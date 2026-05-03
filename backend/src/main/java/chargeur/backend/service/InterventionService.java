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

@Service
@RequiredArgsConstructor
public class InterventionService {

    private final InterventionRepository interventionRepository;
    private final DemandeRepository demandeRepository;
    private final TechnicienRepository technicienRepository;
    private final UtilisateurRepository utilisateurRepository;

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
}