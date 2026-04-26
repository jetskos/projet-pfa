package chargeur.backend.Model;

import chargeur.backend.Model.Users.Utilisateur;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idNotification;

    @Column(nullable = false)
    private String message;

    private LocalDateTime dateEnvoi;

    private boolean statutLecture = false; // false = non lue, true = lue

    // Destinée à un utilisateur (Demandeur, Technicien, ou Responsable)
    @ManyToOne
    @JoinColumn(name = "id_utilisateur", nullable = false)
    private Utilisateur destinataire;
}