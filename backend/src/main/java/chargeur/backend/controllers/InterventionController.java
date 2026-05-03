package chargeur.backend.controllers;

import chargeur.backend.Dto.InterventionRequestDto;
import chargeur.backend.Dto.InterventionResponseDto;
import chargeur.backend.service.InterventionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/interventions")
@RequiredArgsConstructor
public class InterventionController {

    private final InterventionService interventionService;

    @PostMapping("/affecter")
    public ResponseEntity<InterventionResponseDto> affecterTicket(@RequestBody InterventionRequestDto request) {
        return ResponseEntity.ok(interventionService.affecterIntervention(request));
    }
    @GetMapping("/mes-missions/{idTechnicien}")
    public ResponseEntity<List<InterventionResponseDto>> getMissionsTechnicien(@PathVariable Long idTechnicien) {
        // Pour faire simple ici, on récupère les entités et on les transforme en DTO
        List<InterventionResponseDto> missions = interventionService.getInterventionsByTechnicien(idTechnicien);
        return ResponseEntity.ok(missions);
    }
}