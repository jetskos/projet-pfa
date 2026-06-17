package chargeur.backend.Dto.Intervention;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class InterventionResponseDto {
    private Long idIntervention;
    private String titre;
    private String nomTechnicien;
    private String nomResponsable;
    private String statutIntervention;
    private String statutDemande;
    private LocalDateTime datePlanifiee;
}