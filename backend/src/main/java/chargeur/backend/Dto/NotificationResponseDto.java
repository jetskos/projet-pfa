package chargeur.backend.Dto;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class NotificationResponseDto {
    private Long idNotification;
    private String message;
    private LocalDateTime dateEnvoi;
    private boolean lue;
}