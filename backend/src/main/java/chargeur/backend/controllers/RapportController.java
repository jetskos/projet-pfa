package chargeur.backend.controllers;

import chargeur.backend.Dto.RapportRequestDto;
import chargeur.backend.Dto.RapportResponseDto;
import chargeur.backend.Model.Rapport;
import chargeur.backend.service.RapportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rapports")
@RequiredArgsConstructor
public class RapportController {

    private final RapportService rapportService;

    @PostMapping("/soumettre")
    public ResponseEntity<RapportResponseDto> soumettreRapport(@RequestBody RapportRequestDto request) {
        return ResponseEntity.ok(rapportService.soumettreRapport(request));
    }
    @GetMapping("/tous")
    public ResponseEntity<List<Rapport>> getAllRapports() {
        return ResponseEntity.ok(rapportService.getAllRapports());
    }
    @PatchMapping("/{id}/approuver")
    public ResponseEntity<Void> approuverRapport(@PathVariable Long id) {
        rapportService.approuverRapport(id);
        return ResponseEntity.ok().build();
    }
}