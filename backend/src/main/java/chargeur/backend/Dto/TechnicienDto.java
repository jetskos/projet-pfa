package chargeur.backend.Dto;

import lombok.Data;

@Data
public class TechnicienDto {
    private Long idUtilisateur;
    private String nom;
    private String prenom;
    private String specialite;
}