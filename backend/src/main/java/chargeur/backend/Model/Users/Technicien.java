package chargeur.backend.Model.Users;

import chargeur.backend.Model.Intervention.Intervention;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.OneToMany;
import lombok.*;
import java.util.List;

@Entity
@Data
@EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
@AllArgsConstructor
public class Technicien extends Utilisateur {

    private String specialite;

    // boolean primitif (true = disponible, false = occupé)
    private boolean disponibilite = true;

    private String zone;
    private String competence;

    // Pour lister le planning/ l'historique des missions du technicien
    @OneToMany(mappedBy = "technicien", cascade = CascadeType.ALL)
    @JsonIgnore
    @ToString.Exclude
    private List<Intervention> mesInterventions;
}