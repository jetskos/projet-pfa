package chargeur.backend.controllers;

import chargeur.backend.Dto.*;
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
    @PreAuthorize("isAuthenticated()")
    @GetMapping("/profil/{id}")
    public ResponseEntity<ProfilDto> getProfil(@PathVariable Long id) {
        return ResponseEntity.ok(utilisateurService.getProfilUtilisateur(id));
    }

    @PreAuthorize("isAuthenticated()")
    @PutMapping("/profil/{id}/mot-de-passe")
    public ResponseEntity<?> changerMotDePasse(@PathVariable Long id, @RequestBody MotDePasseDto request) {
        try {
            utilisateurService.changerMotDePasse(id, request);
            return ResponseEntity.ok().build();
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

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