package chargeur.backend.controllers;

import chargeur.backend.Dto.Rapport.RapportRequestDto;
import chargeur.backend.Dto.Rapport.RapportResponseDto;
import chargeur.backend.Model.Rapport;
import chargeur.backend.service.RapportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rapports")
@RequiredArgsConstructor
public class RapportController {

    private final RapportService rapportService;

    // Seul le technicien peut soumettre un rapport technique
    @PreAuthorize("hasAnyAuthority('TECHNICIEN', 'ADMINISTRATEUR')")
    @PostMapping("/soumettre")
    public ResponseEntity<RapportResponseDto> soumettreRapport(@RequestBody RapportRequestDto request) {
        return ResponseEntity.ok(rapportService.soumettreRapport(request));
    }

    // Le responsable lit les rapports
    @PreAuthorize("hasAnyAuthority('RESPONSABLE', 'ADMINISTRATEUR')")
    @GetMapping("/tous")
    public ResponseEntity<List<Rapport>> getAllRapports() {
        return ResponseEntity.ok(rapportService.getAllRapports());
    }

    // Le responsable approuve les rapports
    @PreAuthorize("hasAnyAuthority('RESPONSABLE', 'ADMINISTRATEUR')")
    @PatchMapping("/{id}/approuver")
    public ResponseEntity<Void> approuverRapport(@PathVariable Long id) {
        rapportService.approuverRapport(id);
        return ResponseEntity.ok().build();
    }
}