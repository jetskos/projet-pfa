package chargeur.backend.Model.Users;

import jakarta.persistence.Entity;
import lombok.*;

@Entity
@Data
@EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
// Pas besoin de @AllArgsConstructor ici car il n'a pas d'attributs spécifiques
public class Administrateur extends Utilisateur {

}