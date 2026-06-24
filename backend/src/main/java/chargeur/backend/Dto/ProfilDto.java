package chargeur.backend.Dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class ProfilDto {
    private Long idUtilisateur;
    private String nom;
    private String prenom;
    private String email;
    private String role;
    private String infoSupplementaire; // Département ou Spécialité

    // Statistiques dynamiques selon le rôle
    private String stat1Label;
    private long stat1Value;
    private String stat2Label;
    private long stat2Value;
}