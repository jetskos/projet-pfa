package chargeur.backend.service;

import chargeur.backend.Dao.UtilisateurRepository;
import chargeur.backend.Dto.TechnicienDto;
import chargeur.backend.Model.Users.Technicien;
import chargeur.backend.Model.Users.Utilisateur;
import chargeur.backend.enums.TypeRole;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UtilisateurService {

    private final UtilisateurRepository utilisateurRepository;

    public List<TechnicienDto> getTechniciens() {
        // 1. On récupère les entités brutes
        List<Utilisateur> utilisateurs = utilisateurRepository.findByRole(TypeRole.TECHNICIEN);

        // 2. On les convertit en DTO sécurisés
        return utilisateurs.stream().map(u -> {
            TechnicienDto dto = new TechnicienDto();
            dto.setIdUtilisateur(u.getIdUtilisateur());
            dto.setNom(u.getNom());
            dto.setPrenom(u.getPrenom());

            // On vérifie que c'est bien une instance de Technicien pour récupérer sa spécialité
            if (u instanceof Technicien) {
                dto.setSpecialite(((Technicien) u).getSpecialite());
            } else {
                dto.setSpecialite("Généraliste");
            }
            return dto;
        }).collect(Collectors.toList());
    }
}