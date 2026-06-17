package chargeur.backend.controllers;

import chargeur.backend.Dto.NotificationResponseDto;
import chargeur.backend.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @PreAuthorize("isAuthenticated()")
    @GetMapping("/non-lues/{idUtilisateur}")
    public ResponseEntity<List<NotificationResponseDto>> getNonLues(@PathVariable Long idUtilisateur) {
        return ResponseEntity.ok(notificationService.getNotificationsNonLues(idUtilisateur));
    }


    @PreAuthorize("isAuthenticated()")
    @GetMapping("/toutes/{idUtilisateur}")
    public ResponseEntity<List<NotificationResponseDto>> getToutes(@PathVariable Long idUtilisateur) {
        return ResponseEntity.ok(notificationService.getToutesLesNotifications(idUtilisateur));
    }


    @PreAuthorize("isAuthenticated()")
    @PatchMapping("/{id}/lire")
    public ResponseEntity<Void> marquerCommeLue(@PathVariable Long id) {
        notificationService.marquerCommeLue(id);
        return ResponseEntity.ok().build();
    }


    @PreAuthorize("isAuthenticated()")
    @PatchMapping("/tout-lire/{idUtilisateur}")
    public ResponseEntity<Void> marquerToutesCommeLues(@PathVariable Long idUtilisateur) {
        notificationService.marquerToutesCommeLues(idUtilisateur);
        return ResponseEntity.ok().build();
    }
}