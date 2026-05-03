package chargeur.backend.Dto.Demande;

import chargeur.backend.enums.StatutDemande;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class DemandeResponseDto {
    private Long idDemande;
    private LocalDateTime dateDemande;
    private String description;
    private StatutDemande statut;

    private String nomDemandeur;
    private String departementDemandeur;

    private String nomEquipement;
    private String localisationEquipement;
}