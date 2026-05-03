package chargeur.backend.Dto;

import lombok.Data;

@Data
public class DemandeRequestDto {
    private Long idDemandeur;
    private Long idEquipement;
    private String description;
}