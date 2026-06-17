package chargeur.backend.Dao;

import chargeur.backend.Model.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    // Récupère uniquement les notifications non lues d'un utilisateur spécifique
    List<Notification> findByDestinataire_IdUtilisateurAndStatutLectureFalse(Long idUtilisateur);

    // Récupère tout l'historique des notifications d'un utilisateur
    List<Notification> findByDestinataire_IdUtilisateurOrderByDateEnvoiDesc(Long idUtilisateur);

}