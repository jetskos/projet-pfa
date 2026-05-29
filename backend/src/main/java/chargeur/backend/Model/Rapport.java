package chargeur.backend.Model;

import chargeur.backend.Model.Intervention.Intervention;
import chargeur.backend.Model.Intervention.PieceRechange;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Rapport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idRapport;

    private LocalDateTime dateRapport;
    private String resume;

    @Column(columnDefinition = "TEXT")
    private String actionsRealisees;

    private Integer dureeMinutes;
    private String observations;
    private String resultat;
    @Column(name = "est_approuve")
    private Boolean estApprouve = false;

    // Appartient à une intervention
    @OneToOne
    @JoinColumn(name = "id_intervention", nullable = false, unique = true)
    private Intervention intervention;

    // Le matériel RÉELLEMENT consommé lors de l'intervention (pour déduire du stock)
    @ManyToMany
    @JoinTable(
            name = "rapport_pieces_consommees",
            joinColumns = @JoinColumn(name = "id_rapport"),
            inverseJoinColumns = @JoinColumn(name = "id_piece")
    )
    private List<PieceRechange> piecesConsommees;
}