package chargeur.backend.controllers;

import chargeur.backend.Dto.RapportRequestDto;
import chargeur.backend.Dto.RapportResponseDto;
import chargeur.backend.service.RapportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/rapports")
@RequiredArgsConstructor
public class RapportController {

    private final RapportService rapportService;

    @PostMapping("/soumettre")
    public ResponseEntity<RapportResponseDto> soumettreRapport(@RequestBody RapportRequestDto request) {
        return ResponseEntity.ok(rapportService.soumettreRapport(request));
    }
}