package chargeur.backend.controllers;

import chargeur.backend.Dao.PieceRechangeRepository;
import chargeur.backend.Model.Intervention.PieceRechange;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/pieces")
@RequiredArgsConstructor
public class PieceRechangeController {

    private final PieceRechangeRepository pieceRepository;

    // Les techniciens doivent pouvoir voir le stock lors de la clôture
    @PreAuthorize("hasAnyAuthority('TECHNICIEN', 'RESPONSABLE', 'ADMINISTRATEUR')")
    @GetMapping
    public ResponseEntity<List<PieceRechange>> getAllPieces() {
        return ResponseEntity.ok(pieceRepository.findAll());
    }

    // Seul le responsable gère le stock physiquement
    @PreAuthorize("hasAnyAuthority('RESPONSABLE', 'ADMINISTRATEUR' , 'TECHNICIEN')")
    @PostMapping
    public ResponseEntity<PieceRechange> ajouterPiece(@RequestBody PieceRechange piece) {
        return ResponseEntity.ok(pieceRepository.save(piece));
    }

    @PreAuthorize("hasAnyAuthority('RESPONSABLE', 'ADMINISTRATEUR','TECHNICIEN')")
    @PutMapping("/{id}")
    public ResponseEntity<PieceRechange> modifierPiece(@PathVariable Long id, @RequestBody PieceRechange pieceDetails) {
        PieceRechange piece = pieceRepository.findById(id).orElseThrow(() -> new RuntimeException("Pièce introuvable"));
        piece.setNom(pieceDetails.getNom());
        piece.setReference(pieceDetails.getReference());
        piece.setQuantiteEnStock(pieceDetails.getQuantiteEnStock());
        return ResponseEntity.ok(pieceRepository.save(piece));
    }

    @PreAuthorize("hasAnyAuthority('RESPONSABLE', 'ADMINISTRATEUR','TECHNICIEN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimerPiece(@PathVariable Long id) {
        pieceRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }
}