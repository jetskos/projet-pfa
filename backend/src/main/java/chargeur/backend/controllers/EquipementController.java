package chargeur.backend.controllers;

import chargeur.backend.Model.Demande.Equipement;
import chargeur.backend.service.EquipementService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/equipements")
@RequiredArgsConstructor
public class EquipementController {

    private final EquipementService equipementService;

    @PostMapping("/ajouter")
    public ResponseEntity<Equipement> ajouter(@RequestBody Equipement equipement) {
        return ResponseEntity.ok(equipementService.ajouterEquipement(equipement));
    }

    @GetMapping("/tous")
    public ResponseEntity<List<Equipement>> getAll() {
        return ResponseEntity.ok(equipementService.getAllEquipements());
    }
    @PutMapping("/{id}")
    public ResponseEntity<Equipement> modifierEquipement(@PathVariable Long id, @RequestBody Equipement details) {
        return ResponseEntity.ok(equipementService.modifierEquipement(id, details));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimerEquipement(@PathVariable Long id) {
        equipementService.supprimerEquipement(id);
        return ResponseEntity.ok().build();
    }
}