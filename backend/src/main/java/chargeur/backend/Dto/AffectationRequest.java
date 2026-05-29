package chargeur.backend.Dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class AffectationRequest {
    private Long idDemande;
    private Long idResponsable;
    private Long idTechnicien;
    private String titre;
    private LocalDateTime datePlanifiee;
}