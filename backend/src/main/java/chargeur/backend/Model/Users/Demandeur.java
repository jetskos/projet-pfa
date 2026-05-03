package chargeur.backend.Model.Users;

import chargeur.backend.Model.Demande.Demande;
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
public class Demandeur extends Utilisateur {

    private String departement;

    // Pour retrouver facilement toutes les pannes déclarées par cet employé
    @OneToMany(mappedBy = "demandeur", cascade = CascadeType.ALL)
    @JsonIgnore
    @ToString.Exclude
    private List<Demande> mesDemandes;
}