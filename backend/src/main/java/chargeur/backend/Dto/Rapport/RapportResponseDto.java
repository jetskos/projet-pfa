package chargeur.backend.Dto.Rapport;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class RapportResponseDto {
    private Long idRapport;
    private String resume;
    private String statutIntervention;
    private LocalDateTime dateRapport;
    private List<String> nomsPiecesConsommees; // On renvoie le nom des pièces pour l'affichage
    private Boolean estApprouve;
}