package chargeur.backend.controllers;

import chargeur.backend.Dto.Demande.DemandeRequestDto;
import chargeur.backend.Dto.Demande.DemandeResponseDto;
import chargeur.backend.Model.Demande.Demande;
import chargeur.backend.service.DemandeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/demandes")
public class DemandeController {

    @Autowired
    private DemandeService demandeService;

    private DemandeResponseDto mapToDto(Demande demande) {
        DemandeResponseDto dto = new DemandeResponseDto();
        dto.setIdDemande(demande.getIdDemande());
        dto.setDateDemande(demande.getDateDemande());
        dto.setDescription(demande.getDescription());
        dto.setStatut(demande.getStatut());
        dto.setNomDemandeur(demande.getDemandeur().getNom() + " " + demande.getDemandeur().getPrenom());
        dto.setDepartementDemandeur(demande.getDemandeur().getDepartement());
        dto.setNomEquipement(demande.getEquipement().getNom());
        dto.setLocalisationEquipement(demande.getEquipement().getLocalisation());
        return dto;
    }

    // Un employé ou un admin peut créer une demande
    @PreAuthorize("hasAnyAuthority('DEMANDEUR', 'ADMINISTRATEUR')")
    @PostMapping
    public ResponseEntity<DemandeResponseDto> creerDemande(@RequestBody DemandeRequestDto request) {
        Demande nouvelleDemande = demandeService.creerDemande(request.getIdDemandeur(), request.getIdEquipement(), request.getDescription());
        return ResponseEntity.ok(mapToDto(nouvelleDemande));
    }

    // Seul le Responsable (et l'Admin) voit toutes les demandes
    @PreAuthorize("hasAnyAuthority('RESPONSABLE', 'ADMINISTRATEUR')")
    @GetMapping
    public ResponseEntity<List<DemandeResponseDto>> obtenirToutesLesDemandes() {
        List<DemandeResponseDto> liste = demandeService.obtenirToutesLesDemandes().stream().map(this::mapToDto).collect(Collectors.toList());
        return ResponseEntity.ok(liste);
    }

    // L'employé voit son propre historique
    @PreAuthorize("hasAnyAuthority('DEMANDEUR', 'RESPONSABLE', 'ADMINISTRATEUR')")
    @GetMapping("/utilisateur/{id}")
    public ResponseEntity<List<DemandeResponseDto>> obtenirDemandesParUtilisateur(@PathVariable Long id) {
        List<DemandeResponseDto> liste = demandeService.obtenirDemandesParUtilisateur(id).stream().map(this::mapToDto).collect(Collectors.toList());
        return ResponseEntity.ok(liste);
    }
}