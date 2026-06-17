package chargeur.backend.controllers;

import chargeur.backend.Dto.Intervention.InterventionRequestDto;
import chargeur.backend.Dto.Intervention.InterventionResponseDto;
import chargeur.backend.Dto.Intervention.TechnicienRecommandeDto;
import chargeur.backend.service.InterventionService;
import chargeur.backend.util.PdfService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/interventions")
@RequiredArgsConstructor
public class InterventionController {

    private final InterventionService interventionService;
    private final PdfService pdfService;

    // Seul le superviseur peut dispatcher
    @PreAuthorize("hasAnyAuthority('RESPONSABLE', 'ADMINISTRATEUR')")
    @PostMapping("/affecter")
    public ResponseEntity<InterventionResponseDto> affecterTicket(@RequestBody InterventionRequestDto request) {
        return ResponseEntity.ok(interventionService.affecterIntervention(request));
    }

    // Techniciens, Superviseurs et Admins peuvent voir les missions
    @PreAuthorize("hasAnyAuthority('TECHNICIEN', 'RESPONSABLE', 'ADMINISTRATEUR')")
    @GetMapping("/mes-missions/{idTechnicien}")
    public ResponseEntity<List<InterventionResponseDto>> getMissionsTechnicien(@PathVariable Long idTechnicien) {
        return ResponseEntity.ok(interventionService.getInterventionsByTechnicien(idTechnicien));
    }

    @PreAuthorize("hasAnyAuthority('TECHNICIEN', 'RESPONSABLE', 'ADMINISTRATEUR')")
    @GetMapping("/{id}")
    public ResponseEntity<InterventionResponseDto> getIntervention(@PathVariable Long id) {
        return ResponseEntity.ok(interventionService.getInterventionById(id));
    }

    @PreAuthorize("hasAnyAuthority('TECHNICIEN', 'RESPONSABLE', 'ADMINISTRATEUR')")
    @GetMapping("/{id}/pdf")
    public ResponseEntity<byte[]> telechargerRapportPdf(@PathVariable Long id) {
        try {
            byte[] pdfBytes = pdfService.genererRapportPdf(id);
            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=Dossier_Technique_INT_" + id + ".pdf")
                    .contentType(MediaType.APPLICATION_PDF)
                    .body(pdfBytes);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().build();
        }
    }

    // Uniquement pour le Dashboard du Responsable
    @PreAuthorize("hasAnyAuthority('RESPONSABLE', 'ADMINISTRATEUR')")
    @GetMapping("/recommandations/{idDemande}")
    public ResponseEntity<List<TechnicienRecommandeDto>> getRecommandations(@PathVariable Long idDemande) {
        return ResponseEntity.ok(interventionService.recommanderTechniciens(idDemande));
    }
}