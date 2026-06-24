package chargeur.backend.service;

import chargeur.backend.Dao.DemandeRepository;
import chargeur.backend.Dao.InterventionRepository;
import chargeur.backend.Dao.MaintenancePreventiveRepository;
import chargeur.backend.Dao.TechnicienRepository;
import chargeur.backend.Dao.UtilisateurRepository;
import chargeur.backend.Dto.Intervention.InterventionRequestDto;
import chargeur.backend.Dto.Intervention.InterventionResponseDto;
import chargeur.backend.Dto.Intervention.TechnicienRecommandeDto;
import chargeur.backend.Model.Demande.Demande;
import chargeur.backend.Model.Intervention.Intervention;
import chargeur.backend.Model.Intervention.MaintenancePreventive;
import chargeur.backend.Model.Users.Responsable;
import chargeur.backend.Model.Users.Technicien;
import chargeur.backend.Model.Users.Utilisateur;
import chargeur.backend.enums.Priorite;
import chargeur.backend.enums.StatutDemande;
import chargeur.backend.enums.StatutIntervention;
import chargeur.backend.enums.TypeIntervention;
import chargeur.backend.enums.TypeRole;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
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
    private final MaintenancePreventiveRepository maintenancePreventiveRepository;

    @Transactional
    public InterventionResponseDto affecterIntervention(InterventionRequestDto dto) {

        Technicien technicien = technicienRepository.findById(dto.getIdTechnicien())
                .orElseThrow(() -> new RuntimeException("Technicien introuvable avec ID: " + dto.getIdTechnicien()));

        Responsable responsable = (Responsable) utilisateurRepository.findById(dto.getIdResponsable())
                .orElseThrow(() -> new RuntimeException("Responsable introuvable avec ID: " + dto.getIdResponsable()));

        Intervention intervention = new Intervention();
        intervention.setTitre(dto.getTitre());
        intervention.setDateCreation(LocalDateTime.now());
        intervention.setDatePlanifiee(dto.getDatePlanifiee());
        intervention.setPriorite(Priorite.valueOf(dto.getPriorite()));
        intervention.setStatut(StatutIntervention.A_FAIRE);
        intervention.setTechnicien(technicien);
        intervention.setResponsable(responsable);

        String statutDemandeAffichee = "N/A";

        // ─── AIGUILLAGE : PRÉVENTIF VS CORRECTIF ───

        if ("PREVENTIVE".equalsIgnoreCase(dto.getTypeIntervention())) {
            // CAS 1 : INTERVENTION PRÉVENTIVE (Pas de Demande, on cherche la Maintenance)
            if (dto.getIdMaintenancePreventive() == null) {
                throw new IllegalArgumentException("L'ID de la maintenance préventive est requis.");
            }

            MaintenancePreventive mp = maintenancePreventiveRepository.findById(dto.getIdMaintenancePreventive())
                    .orElseThrow(() -> new RuntimeException("Maintenance Préventive introuvable"));

            intervention.setTypeIntervention(TypeIntervention.PREVENTIVE);
            intervention.setMaintenancePreventive(mp);
            intervention.setSite(mp.getEquipement().getLocalisation());
            intervention.setDescription(mp.getTypeDeControle());

        } else {
            // CAS 2 : INTERVENTION CORRECTIVE
            if (dto.getIdDemande() == null) {
                throw new IllegalArgumentException("L'ID de la demande est nul.");
            }

            Demande demande = demandeRepository.findById(dto.getIdDemande())
                    .orElseThrow(() -> new RuntimeException("Demande introuvable avec ID: " + dto.getIdDemande()));

            intervention.setTypeIntervention(TypeIntervention.CORRECTIVE);
            intervention.setDemande(demande);
            intervention.setSite(demande.getEquipement().getLocalisation());
            intervention.setDescription(demande.getDescription());

            demande.setStatut(StatutDemande.PLANIFIE);
            demandeRepository.save(demande);
            statutDemandeAffichee = demande.getStatut().name();

            // Alerte au Demandeur (uniquement s'il y a un demandeur)
            notificationService.envoyerNotification(
                    demande.getDemandeur(),
                    "Votre demande (TKT-" + demande.getIdDemande() + ") a été prise en charge."
            );
        }

        // Sauvegarde de l'intervention dans tous les cas
        Intervention savedIntervention = interventionRepository.save(intervention);

        // Alerte au Technicien dans tous les cas
        notificationService.envoyerNotification(
                technicien,
                "Nouvelle intervention assignée : " + intervention.getTitre() + " sur le site " + intervention.getSite()
        );

        return InterventionResponseDto.builder()
                .idIntervention(savedIntervention.getIdIntervention())
                .titre(savedIntervention.getTitre())
                .nomTechnicien(technicien.getNom() + " " + technicien.getPrenom())
                .nomResponsable(responsable.getNom() + " " + responsable.getPrenom())
                .statutIntervention(savedIntervention.getStatut().name())
                .statutDemande(statutDemandeAffichee)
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

    public List<TechnicienRecommandeDto> recommanderTechniciens(Long idDemande) {
        Demande demande = demandeRepository.findById(idDemande)
                .orElseThrow(() -> new RuntimeException("Demande introuvable"));

        String categoriePanne = demande.getEquipement() != null && demande.getEquipement().getType() != null
                ? demande.getEquipement().getType() : "";

        List<Utilisateur> techniciens = utilisateurRepository.findByRole(TypeRole.TECHNICIEN);
        List<TechnicienRecommandeDto> recommandations = new ArrayList<>();

        for (Utilisateur u : techniciens) {
            if (u instanceof Technicien) {
                Technicien tech = (Technicien) u;
                int score = 0;

                if (tech.getSpecialite() != null && tech.getSpecialite().equalsIgnoreCase(categoriePanne)) {
                    score += 60;
                } else if (tech.getSpecialite() != null && tech.getSpecialite().equalsIgnoreCase("Généraliste")) {
                    score += 30;
                }

                long ticketsEnCours = interventionRepository.countByTechnicien_IdUtilisateurAndStatut(tech.getIdUtilisateur(), StatutIntervention.EN_COURS);

                int scoreDisponibilite = Math.max(0, 40 - ((int)ticketsEnCours * 10));
                score += scoreDisponibilite;

                recommandations.add(TechnicienRecommandeDto.builder()
                        .idTechnicien(tech.getIdUtilisateur())
                        .nomComplet(tech.getNom() + " " + tech.getPrenom())
                        .specialite(tech.getSpecialite() != null ? tech.getSpecialite() : "Non définie")
                        .chargeTravailActuelle((int)ticketsEnCours)
                        .scorePertinence(score)
                        .build());
            }
        }

        return recommandations.stream()
                .sorted(Comparator.comparingInt(TechnicienRecommandeDto::getScorePertinence).reversed())
                .limit(3)
                .collect(Collectors.toList());
    }

    public List<Intervention> findByTechnicien(Long idTechnicien) {
        if (!technicienRepository.existsById(idTechnicien)) {
            throw new RuntimeException("Technicien introuvable avec l'ID: " + idTechnicien);
        }
        return interventionRepository.findByTechnicien_IdUtilisateur(idTechnicien);
    }
}