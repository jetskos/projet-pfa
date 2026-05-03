package chargeur.backend.controllers;

import chargeur.backend.Dto.NotificationResponseDto;
import chargeur.backend.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping("/non-lues/{idUtilisateur}")
    public ResponseEntity<List<NotificationResponseDto>> getNonLues(@PathVariable Long idUtilisateur) {
        return ResponseEntity.ok(notificationService.getNotificationsNonLues(idUtilisateur));
    }
}