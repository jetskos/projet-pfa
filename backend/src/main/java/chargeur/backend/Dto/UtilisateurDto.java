package chargeur.backend.Dto;

import lombok.Data;

@Data
public class UtilisateurDto {
    private Long idUtilisateur;
    private String nom;
    private String prenom;
    private String email;
    private String role;

    // Attributs spécifiques selon l'enfant (Héritage)
    private String specialite; // S'il est Technicien
    private String departement; // S'il est Demandeur
}