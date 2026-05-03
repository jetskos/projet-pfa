package chargeur.backend.Model.Demande;

import chargeur.backend.Model.Intervention.MaintenancePreventive;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.util.List;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Equipement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idEquipement;

    private String reference; // numeroSerie dans votre UML
    private String nom;
    private String type;
    private String localisation;
    private String etat;
    private LocalDate dateMiseEnService;

    // Pour consulter l'historique des demandes liées à cet équipement
    @OneToMany(mappedBy = "equipement", cascade = CascadeType.ALL)
    @JsonIgnore
    @ToString.Exclude
    private List<Demande> historiqueDemandes;

    @OneToMany(mappedBy = "equipement", cascade = CascadeType.ALL)
    @JsonIgnore
    @ToString.Exclude
    private List<MaintenancePreventive> maintenancesPreventives;
}