package chargeur.backend.Model.Intervention;

import chargeur.backend.Model.Demande.Demande;
import chargeur.backend.Model.Rapport;
import chargeur.backend.Model.Users.Responsable;
import chargeur.backend.Model.Users.Technicien;
import chargeur.backend.enums.Priorite;
import chargeur.backend.enums.StatutIntervention;
import chargeur.backend.enums.TypeIntervention;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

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

    // Le type d'intervention (Corrective ou Préventive)
    @Enumerated(EnumType.STRING)
    private TypeIntervention typeIntervention;

    // nullable = true car une intervention préventive n'a pas de demande
    @OneToOne
    @JoinColumn(name = "id_demande", nullable = true, unique = true)
    private Demande demande;

    // Lien vers la planification préventive (nullable car une panne n'est pas préventive)
    @ManyToOne
    @JoinColumn(name = "id_maintenance_preventive", nullable = true)
    private MaintenancePreventive maintenancePreventive;

    @ManyToOne
    @JoinColumn(name = "id_technicien")
    private Technicien technicien;

    @ManyToOne
    @JoinColumn(name = "id_responsable")
    private Responsable responsable;

    @OneToOne(mappedBy = "intervention", cascade = CascadeType.ALL)
    @JsonIgnore
    @ToString.Exclude
    private Rapport rapport;

    @ManyToMany
    @JoinTable(
            name = "intervention_pieces_prevues",
            joinColumns = @JoinColumn(name = "id_intervention"),
            inverseJoinColumns = @JoinColumn(name = "id_piece")
    )
    private List<PieceRechange> piecesPrevues;
}