package chargeur.backend.Model.Intervention;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class PieceRechange {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idPiece;

    @Column(nullable = false)
    private String nom;

    private String reference;

    // Gérer la quantité en stock
    private Integer quantiteEnStock = 0;

}