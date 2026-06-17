package chargeur.backend.service;

import chargeur.backend.Dao.DemandeRepository;
import chargeur.backend.Dao.InterventionRepository;
import chargeur.backend.Dao.UtilisateurRepository;
import chargeur.backend.Dto.TechnicienDto;
import chargeur.backend.Dto.UtilisateurDto;
import chargeur.backend.Dto.UtilisateurRequestDto;
import chargeur.backend.Model.Users.Demandeur;
import chargeur.backend.Model.Users.Responsable;
import chargeur.backend.Model.Users.Technicien;
import chargeur.backend.Model.Users.Utilisateur;
import chargeur.backend.enums.TypeRole;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UtilisateurService {

    private final UtilisateurRepository utilisateurRepository;
    private final DemandeRepository demandeRepository;
    private final InterventionRepository interventionRepository;
    private final PasswordEncoder passwordEncoder;

    private UtilisateurDto mapToDto(Utilisateur u) {
        UtilisateurDto dto = new UtilisateurDto();
        dto.setIdUtilisateur(u.getIdUtilisateur());
        dto.setNom(u.getNom());
        dto.setPrenom(u.getPrenom());
        dto.setEmail(u.getEmail());
        dto.setRole(u.getRole().name());

        if (u instanceof Technicien) dto.setSpecialite(((Technicien) u).getSpecialite());
        if (u instanceof Demandeur) dto.setDepartement(((Demandeur) u).getDepartement());

        return dto;
    }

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
    public List<UtilisateurDto> getAllUtilisateurs() {
        List<Utilisateur> utilisateurs = utilisateurRepository.findAll();

        return utilisateurs.stream().map(u -> {
            UtilisateurDto dto = new UtilisateurDto();
            dto.setIdUtilisateur(u.getIdUtilisateur());
            dto.setNom(u.getNom());
            dto.setPrenom(u.getPrenom());
            dto.setEmail(u.getEmail());
            dto.setRole(u.getRole().name());

            // Extraction des données spécifiques basées sur le polymorphisme (Héritage JPA)
            if (u instanceof Technicien) {
                dto.setSpecialite(((Technicien) u).getSpecialite());
            } else if (u instanceof Demandeur) {
                dto.setDepartement(((Demandeur) u).getDepartement());
            }

            return dto;
        }).collect(Collectors.toList());
    }
    @Transactional
    public UtilisateurDto creerUtilisateur(UtilisateurRequestDto dto) {
        Utilisateur u;
        // Polymorphisme basé sur le rôle
        if ("TECHNICIEN".equals(dto.getRole())) {
            u = new Technicien();
            ((Technicien) u).setSpecialite(dto.getSpecialite());
        } else if ("DEMANDEUR".equals(dto.getRole())) {
            u = new Demandeur();
            ((Demandeur) u).setDepartement(dto.getDepartement());
        } else {
            u = new Responsable();
        }

        u.setNom(dto.getNom());
        u.setPrenom(dto.getPrenom());
        u.setEmail(dto.getEmail());
        u.setMotDePasse(passwordEncoder.encode(dto.getMotDePasse())); // Hachage obligatoire
        u.setRole(TypeRole.valueOf(dto.getRole()));

        return mapToDto(utilisateurRepository.save(u));
    }

    @Transactional
    public UtilisateurDto modifierUtilisateur(Long id, UtilisateurRequestDto dto) {
        Utilisateur u = utilisateurRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

        u.setNom(dto.getNom());
        u.setPrenom(dto.getPrenom());
        u.setEmail(dto.getEmail());

        // LOGIQUE SÉCURITÉ : On ne met à jour le mdp que s'il n'est pas vide
        if (dto.getMotDePasse() != null && !dto.getMotDePasse().isEmpty()) {
            u.setMotDePasse(passwordEncoder.encode(dto.getMotDePasse()));
        }

        return mapToDto(utilisateurRepository.save(u));
    }

    public void supprimerUtilisateur(Long id) {
        // Vérification avant suppression pour éviter les erreurs de clés étrangères
        if (demandeRepository.existsByDemandeur_IdUtilisateur(id) ||
                interventionRepository.findByTechnicien_IdUtilisateur(id).size() > 0) {
            throw new RuntimeException("Impossible de supprimer : cet utilisateur est lié à des tickets.");
        }
        utilisateurRepository.deleteById(id);
    }
}