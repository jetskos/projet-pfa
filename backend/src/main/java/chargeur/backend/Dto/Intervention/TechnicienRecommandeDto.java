package chargeur.backend.Dto.Intervention;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TechnicienRecommandeDto {
    private Long idTechnicien;
    private String nomComplet;
    private String specialite;
    private int chargeTravailActuelle;
    private int scorePertinence;
}