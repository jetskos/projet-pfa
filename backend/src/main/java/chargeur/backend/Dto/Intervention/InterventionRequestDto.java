package chargeur.backend.Dto.Intervention;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class InterventionRequestDto {
    private Long idDemande;
    private Long idTechnicien;
    private Long idResponsable;
    private String titre;
    private String priorite; // ex: "HAUTE", "NORMALE" (from your Priorite enum)
    private LocalDateTime datePlanifiee;
    private Long idMaintenancePreventive;
    private String typeIntervention;
}