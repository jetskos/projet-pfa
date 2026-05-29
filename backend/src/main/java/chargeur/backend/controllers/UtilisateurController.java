package chargeur.backend.controllers;

import chargeur.backend.Dto.TechnicienDto;
import chargeur.backend.service.UtilisateurService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/utilisateurs")
@RequiredArgsConstructor
public class UtilisateurController {

    private final UtilisateurService utilisateurService;

    @GetMapping("/techniciens")
    public ResponseEntity<List<TechnicienDto>> getTechniciens() {
        return ResponseEntity.ok(utilisateurService.getTechniciens());
    }
}