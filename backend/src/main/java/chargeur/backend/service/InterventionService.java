package chargeur.backend.service;

import chargeur.backend.Dao.DemandeRepository;
import chargeur.backend.Dao.InterventionRepository;
import chargeur.backend.Dao.TechnicienRepository;
import chargeur.backend.Dao.UtilisateurRepository;
import chargeur.backend.Dto.InterventionRequestDto;
import chargeur.backend.Dto.InterventionResponseDto;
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

        // 1. Fetch data
        Demande demande = demandeRepository.findById(dto.getIdDemande())
                .orElseThrow(() -> new RuntimeException("Demande introuvable avec ID: " + dto.getIdDemande()));

        Technicien technicien = technicienRepository.findById(dto.getIdTechnicien())
                .orElseThrow(() -> new RuntimeException("Technicien introuvable avec ID: " + dto.getIdTechnicien()));

        // Fetching Responsable via the parent repository
        Responsable responsable = (Responsable) utilisateurRepository.findById(dto.getIdResponsable())
                .orElseThrow(() -> new RuntimeException("Responsable introuvable avec ID: " + dto.getIdResponsable()));

        // 2. Create Intervention
        Intervention intervention = new Intervention();
        intervention.setTitre(dto.getTitre());
        intervention.setDescription(demande.getDescription());
        intervention.setSite(demande.getEquipement().getLocalisation());
        intervention.setDateCreation(LocalDateTime.now());
        intervention.setDatePlanifiee(dto.getDatePlanifiee());

        // Using your specific Enums
        intervention.setPriorite(Priorite.valueOf(dto.getPriorite()));
        intervention.setStatut(StatutIntervention.A_FAIRE);
        intervention.setTypeIntervention(TypeIntervention.CORRECTIVE);

        // 3. Link entities
        intervention.setDemande(demande);
        intervention.setTechnicien(technicien);
        intervention.setResponsable(responsable);

        // 4. Update Demande status (Using your Enum: PLANIFIE)
        demande.setStatut(StatutDemande.PLANIFIE);
        demandeRepository.save(demande);

        // 5. Save Intervention
        Intervention savedIntervention = interventionRepository.save(intervention);
        notificationService.envoyerNotification(
                technicien,
                "Nouvelle intervention assignée : " + intervention.getTitre() + " sur le site " + intervention.getSite()
        );

        // 6. Return mapped DTO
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
        // On récupère la liste depuis la base de données via le repository
        return interventionRepository.findByTechnicien_IdUtilisateur(idTechnicien)
                .stream() // On ouvre un flux pour transformer les données
                .map(intervention -> {

                    // Sécurisation au cas où l'intervention n'aurait pas de demande liée (ex: maintenance préventive)
                    String statutDemandeStr = (intervention.getDemande() != null)
                            ? intervention.getDemande().getStatut().name()
                            : "N/A";

                    // Construction et retour du DTO pour chaque intervention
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
                .collect(Collectors.toList()); // On regroupe tout dans une nouvelle liste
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
}