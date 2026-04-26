package chargeur.backend.Model.Users;

import chargeur.backend.Model.Notification;
import chargeur.backend.enums.TypeRole;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import java.util.List;

@Entity
@Inheritance(strategy = InheritanceType.JOINED)
@Data
@NoArgsConstructor
@AllArgsConstructor
public abstract class Utilisateur {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    protected Long idUtilisateur;

    protected String nom;
    protected String prenom;

    @Column(unique = true, nullable = false)
    protected String email;

    @Column(nullable = false)
    protected String motDePasse;

    protected String telephone;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    protected TypeRole role;

    // Un utilisateur peut recevoir plusieurs notifications
    @OneToMany(mappedBy = "destinataire", cascade = CascadeType.ALL)
    @JsonIgnore
    @ToString.Exclude
    protected List<Notification> notifications;
}