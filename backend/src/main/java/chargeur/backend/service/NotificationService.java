package chargeur.backend.service;

import chargeur.backend.Dao.NotificationRepository;
import chargeur.backend.Dto.NotificationResponseDto;
import chargeur.backend.Model.Notification;
import chargeur.backend.Model.Users.Utilisateur;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public void envoyerNotification(Utilisateur destinataire, String message) {
        Notification notif = new Notification();
        notif.setDestinataire(destinataire);
        notif.setMessage(message);
        notif.setDateEnvoi(LocalDateTime.now());
        notif.setStatutLecture(false);
        notificationRepository.save(notif);
    }

    public List<NotificationResponseDto> getNotificationsNonLues(Long idUtilisateur) {
        return notificationRepository.findByDestinataire_IdUtilisateurAndStatutLectureFalse(idUtilisateur)
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    //  Récupérer tout l'historique
    public List<NotificationResponseDto> getToutesLesNotifications(Long idUtilisateur) {
        return notificationRepository.findByDestinataire_IdUtilisateurOrderByDateEnvoiDesc(idUtilisateur)
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    // Marquer comme lue
    @Transactional
    public void marquerCommeLue(Long idNotification) {
        Notification notif = notificationRepository.findById(idNotification)
                .orElseThrow(() -> new RuntimeException("Notification introuvable"));
        notif.setStatutLecture(true);
        notificationRepository.save(notif);
    }

    //  Tout marquer comme lu d'un coup
    @Transactional
    public void marquerToutesCommeLues(Long idUtilisateur) {
        List<Notification> nonLues = notificationRepository.findByDestinataire_IdUtilisateurAndStatutLectureFalse(idUtilisateur);
        nonLues.forEach(n -> n.setStatutLecture(true));
        notificationRepository.saveAll(nonLues);
    }

    private NotificationResponseDto mapToDto(Notification n) {
        return NotificationResponseDto.builder()
                .idNotification(n.getIdNotification())
                .message(n.getMessage())
                .dateEnvoi(n.getDateEnvoi())
                .lue(n.isStatutLecture())
                .build();
    }
}