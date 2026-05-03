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
public class Responsable extends Utilisateur {

    // Pour garder une trace des interventions planifiées par ce responsable spécifique
    @OneToMany(mappedBy = "responsable", cascade = CascadeType.ALL)
    @JsonIgnore
    @ToString.Exclude
    private List<Intervention> interventionsPlanifiees;
}