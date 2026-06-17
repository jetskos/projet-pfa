package chargeur.backend.Dto;

import lombok.Data;

@Data
public class UtilisateurRequestDto {
    private String nom;
    private String prenom;
    private String email;
    private String motDePasse;
    private String role; // "TECHNICIEN", "DEMANDEUR", etc.

    // Champs conditionnels (selon le rôle choisi dans le formulaire)
    private String specialite;
    private String departement;
}