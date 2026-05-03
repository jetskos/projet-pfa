package chargeur.backend.Dto.Demande;

import lombok.Data;

@Data
public class DemandeRequestDto {
    private Long idDemandeur;
    private Long idEquipement;
    private String description;
}