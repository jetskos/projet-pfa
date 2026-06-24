package chargeur.backend.Model.Intervention;

import chargeur.backend.Model.Demande.Equipement;
import chargeur.backend.Model.Users.Technicien;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class MaintenancePreventive {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idMaintenance;

    private String periodicite; // ex: "Hebdomadaire", "Mensuelle", "Annuelle"
    private LocalDate prochaineEcheance;
    private String typeDeControle;

    // Concerne un équipement spécifique
    @ManyToOne
    @JoinColumn(name = "id_equipement", nullable = false)
    private Equipement equipement;

    @ManyToOne
    @JoinColumn(name = "id_technicien", nullable = true)
    private Technicien technicien;
}