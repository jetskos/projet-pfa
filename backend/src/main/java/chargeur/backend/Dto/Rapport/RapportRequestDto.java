package chargeur.backend.Dto.Rapport;

import lombok.Data;
import java.util.List;

@Data
public class RapportRequestDto {
    private Long idIntervention;
    private String resume;
    private String actionsRealisees;
    private Integer dureeMinutes;
    private String observations;
    private String resultat;
    // Le technicien envoie juste la liste des IDs des pièces qu'il a utilisées
    private List<Long> idsPiecesConsommees;
}