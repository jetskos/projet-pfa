package chargeur.backend.controllers;

import chargeur.backend.Dto.InterventionRequestDto;
import chargeur.backend.Dto.InterventionResponseDto;
import chargeur.backend.service.InterventionService;
import chargeur.backend.util.PdfService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/interventions")
@RequiredArgsConstructor
public class InterventionController {

    private final InterventionService interventionService;
    private final PdfService pdfService;

    @PostMapping("/affecter")
    public ResponseEntity<InterventionResponseDto> affecterTicket(@RequestBody InterventionRequestDto request) {
        return ResponseEntity.ok(interventionService.affecterIntervention(request));
    }

    @GetMapping("/mes-missions/{idTechnicien}")
    public ResponseEntity<List<InterventionResponseDto>> getMissionsTechnicien(@PathVariable Long idTechnicien) {
        List<InterventionResponseDto> missions = interventionService.getInterventionsByTechnicien(idTechnicien);
        return ResponseEntity.ok(missions);
    }

    @GetMapping("/{id}")
    public ResponseEntity<InterventionResponseDto> getIntervention(@PathVariable Long id) {
        return ResponseEntity.ok(interventionService.getInterventionById(id));
    }

    @GetMapping("/{id}/pdf")
    public ResponseEntity<byte[]> telechargerRapportPdf(@PathVariable Long id) {
        try {
            // L'appel utilise désormais l'identifiant pour extraire l'arbre complet de l'entité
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
}