package chargeur.backend.controllers;

import chargeur.backend.Model.Demande.Equipement;
import chargeur.backend.service.EquipementService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/equipements")
@RequiredArgsConstructor
public class EquipementController {

    private final EquipementService equipementService;

    // Seul le responsable ou l'admin peut modifier le parc
    @PreAuthorize("hasAnyAuthority('RESPONSABLE', 'ADMINISTRATEUR')")
    @PostMapping("/ajouter")
    public ResponseEntity<Equipement> ajouter(@RequestBody Equipement equipement) {
        return ResponseEntity.ok(equipementService.ajouterEquipement(equipement));
    }

    // Tout le monde doit pouvoir voir les équipements pour créer des tickets ou travailler
    @PreAuthorize("isAuthenticated()")
    @GetMapping("/tous")
    public ResponseEntity<List<Equipement>> getAll() {
        return ResponseEntity.ok(equipementService.getAllEquipements());
    }

    @PreAuthorize("hasAnyAuthority('RESPONSABLE', 'ADMINISTRATEUR')")
    @PutMapping("/{id}")
    public ResponseEntity<Equipement> modifierEquipement(@PathVariable Long id, @RequestBody Equipement details) {
        return ResponseEntity.ok(equipementService.modifierEquipement(id, details));
    }

    @PreAuthorize("hasAnyAuthority('RESPONSABLE', 'ADMINISTRATEUR')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimerEquipement(@PathVariable Long id) {
        equipementService.supprimerEquipement(id);
        return ResponseEntity.ok().build();
    }
}