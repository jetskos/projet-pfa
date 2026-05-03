package chargeur.backend.service;

import chargeur.backend.Dao.NotificationRepository;
import chargeur.backend.Dto.NotificationResponseDto;
import chargeur.backend.Model.Notification;
import chargeur.backend.Model.Users.Utilisateur;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;

    // Méthode pour CRÉER une notification (utilisée en interne par les autres services)
    public void envoyerNotification(Utilisateur destinataire, String message) {
        Notification notif = new Notification();
        notif.setDestinataire(destinataire);
        notif.setMessage(message);
        notif.setDateEnvoi(LocalDateTime.now());
        notif.setStatutLecture(false); // Non lue par défaut
        notificationRepository.save(notif);
    }

    // Méthode pour le Frontend : Lire les notifications non lues
    public List<NotificationResponseDto> getNotificationsNonLues(Long idUtilisateur) {
        return notificationRepository.findByDestinataire_IdUtilisateurAndStatutLectureFalse(idUtilisateur)
                .stream()
                .map(n -> NotificationResponseDto.builder()
                        .idNotification(n.getIdNotification())
                        .message(n.getMessage())
                        .dateEnvoi(n.getDateEnvoi())
                        .lue(n.isStatutLecture())
                        .build())
                .collect(Collectors.toList());
    }
}