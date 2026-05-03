package chargeur.backend.Model.Demande;

import chargeur.backend.Model.Intervention.Intervention;
import chargeur.backend.Model.Users.Demandeur;
import chargeur.backend.enums.StatutDemande;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Demande {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idDemande;

    private LocalDateTime dateDemande;
    private String description;

    @Enumerated(EnumType.STRING)
    private StatutDemande statut;

    // Plusieurs demandes peuvent être faites par un seul demandeur
    @ManyToOne
    @JoinColumn(name = "id_demandeur", nullable = false)
    private Demandeur demandeur;

    // Plusieurs demandes peuvent concerner le même équipement
    @ManyToOne
    @JoinColumn(name = "id_equipement", nullable = false)
    private Equipement equipement;

    // La demande génère au maximum UNE intervention (Relation 1..1)
    @OneToOne(mappedBy = "demande", cascade = CascadeType.ALL)
    @JsonIgnore
    @ToString.Exclude
    private Intervention intervention;
}