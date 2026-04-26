package chargeur.backend.Model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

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

    @Column(columnDefinition = "TEXT")
    private String piecesChangees;

    private Integer dureeMinutes;
    private String observations;
    private String resultat;

    // Appartient à une intervention
    @OneToOne
    @JoinColumn(name = "id_intervention", nullable = false, unique = true)
    private Intervention intervention;
}