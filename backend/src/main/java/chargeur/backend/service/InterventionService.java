

    package chargeur.backend.service;

import chargeur.backend.Dao.DemandeRepository;
import chargeur.backend.Dao.InterventionRepository;
import chargeur.backend.Dao.TechnicienRepository;
import chargeur.backend.Dao.UtilisateurRepository;
import chargeur.backend.Dto.Intervention.InterventionRequestDto;
import chargeur.backend.Dto.Intervention.InterventionResponseDto;
import chargeur.backend.Dto.Intervention.TechnicienRecommandeDto;
import chargeur.backend.Model.Demande.Demande;
import chargeur.backend.Model.Intervention.Intervention;
import chargeur.backend.Model.Users.Responsable;
import chargeur.backend.Model.Users.Technicien;
import chargeur.backend.enums.Priorite;
import chargeur.backend.enums.StatutDemande;
import chargeur.backend.enums.StatutIntervention;
import chargeur.backend.enums.TypeIntervention;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

    @Service
    @RequiredArgsConstructor
    public class InterventionService {

        private final InterventionRepository interventionRepository;
        private final DemandeRepository demandeRepository;
        private final TechnicienRepository technicienRepository;
        private final UtilisateurRepository utilisateurRepository;
        private final NotificationService notificationService;

        @Transactional
        public InterventionResponseDto affecterIntervention(InterventionRequestDto dto) {

            Demande demande = demandeRepository.findById(dto.getIdDemande())
                    .orElseThrow(() -> new RuntimeException("Demande introuvable avec ID: " + dto.getIdDemande()));

            Technicien technicien = technicienRepository.findById(dto.getIdTechnicien())
                    .orElseThrow(() -> new RuntimeException("Technicien introuvable avec ID: " + dto.getIdTechnicien()));

            Responsable responsable = (Responsable) utilisateurRepository.findById(dto.getIdResponsable())
                    .orElseThrow(() -> new RuntimeException("Responsable introuvable avec ID: " + dto.getIdResponsable()));

            Intervention intervention = new Intervention();
            intervention.setTitre(dto.getTitre());
            intervention.setDescription(demande.getDescription());
            intervention.setSite(demande.getEquipement().getLocalisation());
            intervention.setDateCreation(LocalDateTime.now());
            intervention.setDatePlanifiee(dto.getDatePlanifiee());

            intervention.setPriorite(Priorite.valueOf(dto.getPriorite()));
            intervention.setStatut(StatutIntervention.A_FAIRE);
            intervention.setTypeIntervention(TypeIntervention.CORRECTIVE);

            intervention.setDemande(demande);
            intervention.setTechnicien(technicien);
            intervention.setResponsable(responsable);

            demande.setStatut(StatutDemande.PLANIFIE);
            demandeRepository.save(demande);

            Intervention savedIntervention = interventionRepository.save(intervention);

            // DÉCLENCHEUR 1 : Alerte au Technicien
            notificationService.envoyerNotification(
                    technicien,
                    "Nouvelle intervention assignée : " + intervention.getTitre() + " sur le site " + intervention.getSite()
            );

            // DÉCLENCHEUR 2 : Alerte au Demandeur
            notificationService.envoyerNotification(
                    demande.getDemandeur(),
                    "Votre demande (TKT-" + demande.getIdDemande() + ") a été prise en charge par le technicien " + technicien.getNom() + "."
            );

            return InterventionResponseDto.builder()
                    .idIntervention(savedIntervention.getIdIntervention())
                    .titre(savedIntervention.getTitre())
                    .nomTechnicien(technicien.getNom() + " " + technicien.getPrenom())
                    .nomResponsable(responsable.getNom() + " " + responsable.getPrenom())
                    .statutIntervention(savedIntervention.getStatut().name())
                    .statutDemande(demande.getStatut().name())
                    .datePlanifiee(savedIntervention.getDatePlanifiee())
                    .build();
        }

        public List<InterventionResponseDto> getInterventionsByTechnicien(Long idTechnicien) {
            return interventionRepository.findByTechnicien_IdUtilisateur(idTechnicien)
                    .stream()
                    .map(intervention -> {
                        String statutDemandeStr = (intervention.getDemande() != null)
                                ? intervention.getDemande().getStatut().name()
                                : "N/A";
                        return InterventionResponseDto.builder()
                                .idIntervention(intervention.getIdIntervention())
                                .titre(intervention.getTitre())
                                .nomTechnicien(intervention.getTechnicien().getNom() + " " + intervention.getTechnicien().getPrenom())
                                .nomResponsable(intervention.getResponsable().getNom() + " " + intervention.getResponsable().getPrenom())
                                .statutIntervention(intervention.getStatut().name())
                                .statutDemande(statutDemandeStr)
                                .datePlanifiee(intervention.getDatePlanifiee())
                                .build();
                    })
                    .collect(Collectors.toList());
        }

        public InterventionResponseDto getInterventionById(Long id) {
            Intervention intervention = interventionRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Intervention non trouvée"));

            return InterventionResponseDto.builder()
                    .idIntervention(intervention.getIdIntervention())
                    .titre(intervention.getTitre())
                    .nomTechnicien(intervention.getTechnicien().getNom() + " " + intervention.getTechnicien().getPrenom())
                    .nomResponsable(intervention.getResponsable().getNom() + " " + intervention.getResponsable().getPrenom())
                    .statutIntervention(intervention.getStatut().name())
                    .datePlanifiee(intervention.getDatePlanifiee())
                    .build();
        }


        //SMART DISPATCH (recommendation)
        public List<TechnicienRecommandeDto> recommanderTechniciens(Long idDemande) {
            Demande demande = demandeRepository.findById(idDemande)
                    .orElseThrow(() -> new RuntimeException("Demande introuvable"));

            // Protection si l'équipement n'a pas de type
            String categoriePanne = demande.getEquipement() != null && demande.getEquipement().getType() != null
                    ? demande.getEquipement().getType() : "";

            // On récupère tous les techniciens
            List<chargeur.backend.Model.Users.Utilisateur> techniciens = utilisateurRepository.findByRole(chargeur.backend.enums.TypeRole.TECHNICIEN);
            List<chargeur.backend.Dto.Intervention.TechnicienRecommandeDto> recommandations = new java.util.ArrayList<>();

            for (chargeur.backend.Model.Users.Utilisateur u : techniciens) {
                if (u instanceof Technicien) {
                    Technicien tech = (Technicien) u;
                    int score = 0;

                    // Règle 1 : Correspondance de spécialité (+60 points max)
                    if (tech.getSpecialite() != null && tech.getSpecialite().equalsIgnoreCase(categoriePanne)) {
                        score += 60;
                    } else if (tech.getSpecialite() != null && tech.getSpecialite().equalsIgnoreCase("Généraliste")) {
                        score += 30; // Un généraliste peut dépanner, mais ce n'est pas l'idéal
                    }

                    // Règle 2 : Charge de travail (-10 points par ticket en cours)
                    long ticketsEnCours = interventionRepository.countByTechnicien_IdUtilisateurAndStatut(tech.getIdUtilisateur(), StatutIntervention.EN_COURS);

                    // Formule : Disponibilité maximale donne 40 points. Baisse si surchargé.
                    int scoreDisponibilite = Math.max(0, 40 - ((int)ticketsEnCours * 10));
                    score += scoreDisponibilite;

                    recommandations.add(chargeur.backend.Dto.Intervention.TechnicienRecommandeDto.builder()
                            .idTechnicien(tech.getIdUtilisateur())
                            .nomComplet(tech.getNom() + " " + tech.getPrenom())
                            .specialite(tech.getSpecialite() != null ? tech.getSpecialite() : "Non définie")
                            .chargeTravailActuelle((int)ticketsEnCours)
                            .scorePertinence(score)
                            .build());
                }
            }

            // Trier du plus haut score au plus bas, et garder le TOP 3
            return recommandations.stream()
                    .sorted(java.util.Comparator.comparingInt(chargeur.backend.Dto.Intervention.TechnicienRecommandeDto::getScorePertinence).reversed())
                    .limit(3)
                    .collect(java.util.stream.Collectors.toList());
        }

    }