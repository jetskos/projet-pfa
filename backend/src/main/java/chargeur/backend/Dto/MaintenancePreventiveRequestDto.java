package chargeur.backend.Dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class MaintenancePreventiveRequestDto {
    private Long idEquipement;
    private String periodicite; // Ex: "MENSUELLE", "ANNUELLE"
    private LocalDate prochaineEcheance;
    private String typeDeControle;
    private Long idTechnicien;

}