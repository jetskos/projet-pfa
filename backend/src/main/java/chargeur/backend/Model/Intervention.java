package chargeur.backend.Model;

import chargeur.backend.Model.Users.Responsable;
import chargeur.backend.Model.Users.Technicien;
import chargeur.backend.enums.Priorite;
import chargeur.backend.enums.StatutIntervention;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Intervention {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idIntervention;

    private String titre;
    private String description;
    private String site;
    private LocalDateTime dateCreation;
    private LocalDateTime datePlanifiee;

    @Enumerated(EnumType.STRING)
    private Priorite priorite;

    @Enumerated(EnumType.STRING)
    private StatutIntervention statut;

    // Liée à une demande spécifique
    @OneToOne
    @JoinColumn(name = "id_demande", nullable = false, unique = true)
    private Demande demande;

    // Affectée à un technicien
    @ManyToOne
    @JoinColumn(name = "id_technicien")
    private Technicien technicien;

    // Planifiée par un responsable
    @ManyToOne
    @JoinColumn(name = "id_responsable")
    private Responsable responsable;

    // L'intervention possède un rapport final
    @OneToOne(mappedBy = "intervention", cascade = CascadeType.ALL)
    @JsonIgnore
    @ToString.Exclude
    private Rapport rapport;
}