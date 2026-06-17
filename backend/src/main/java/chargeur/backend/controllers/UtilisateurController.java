package chargeur.backend.controllers;

import chargeur.backend.Dto.TechnicienDto;
import chargeur.backend.Dto.UtilisateurDto;
import chargeur.backend.Dto.UtilisateurRequestDto;
import chargeur.backend.service.UtilisateurService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/utilisateurs")
@RequiredArgsConstructor
public class UtilisateurController {

    private final UtilisateurService utilisateurService;

    @PreAuthorize("hasAnyAuthority('RESPONSABLE', 'ADMINISTRATEUR')")
    @GetMapping("/techniciens")
    public ResponseEntity<List<TechnicienDto>> getTechniciens() {
        return ResponseEntity.ok(utilisateurService.getTechniciens());
    }

    @PreAuthorize("hasAuthority('ADMINISTRATEUR')")
    @GetMapping("/tous")
    public ResponseEntity<List<UtilisateurDto>> getAllUtilisateurs() {
        return ResponseEntity.ok(utilisateurService.getAllUtilisateurs());
    }

    @PreAuthorize("hasAuthority('ADMINISTRATEUR')")
    @PostMapping("/creer")
    public ResponseEntity<UtilisateurDto> creerUtilisateur(@RequestBody UtilisateurRequestDto request) {
        return ResponseEntity.ok(utilisateurService.creerUtilisateur(request));
    }

    @PreAuthorize("hasAuthority('ADMINISTRATEUR')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimerUtilisateur(@PathVariable Long id) {
        utilisateurService.supprimerUtilisateur(id);
        return ResponseEntity.noContent().build();
    }

    @PreAuthorize("hasAuthority('ADMINISTRATEUR')")
    @PutMapping("/{id}")
    public ResponseEntity<UtilisateurDto> modifierUtilisateur(@PathVariable Long id, @RequestBody UtilisateurRequestDto request) {
        return ResponseEntity.ok(utilisateurService.modifierUtilisateur(id, request));
    }
}