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
import chargeur.backend.Dto.ProfilDto;
import chargeur.backend.Dto.MotDePasseDto;
import chargeur.backend.enums.StatutDemande;
import chargeur.backend.enums.StatutIntervention;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UtilisateurService {

    private final UtilisateurRepository utilisateurRepository;
    private final DemandeRepository demandeRepository;
    private final InterventionRepository interventionRepository;
    private final PasswordEncoder passwordEncoder;
    public ProfilDto getProfilUtilisateur(Long idUtilisateur) {
        Utilisateur u = utilisateurRepository.findById(idUtilisateur)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

        ProfilDto.ProfilDtoBuilder builder = ProfilDto.builder()
                .idUtilisateur(u.getIdUtilisateur())
                .nom(u.getNom())
                .prenom(u.getPrenom())
                .email(u.getEmail())
                .role(u.getRole().name());

        if (u instanceof Technicien) {
            builder.infoSupplementaire(((Technicien) u).getSpecialite());
            builder.stat1Label("Missions Assignées");
            builder.stat1Value(interventionRepository.countByTechnicien_IdUtilisateur(idUtilisateur));
            builder.stat2Label("Missions En Cours");
            builder.stat2Value(interventionRepository.countByTechnicien_IdUtilisateurAndStatut(idUtilisateur, StatutIntervention.EN_COURS));
        } else if (u instanceof Demandeur) {
            builder.infoSupplementaire(((Demandeur) u).getDepartement());
            builder.stat1Label("Incidents Déclarés");
            builder.stat1Value(demandeRepository.countByDemandeur_IdUtilisateur(idUtilisateur));
            builder.stat2Label("Demandes Non Résolues");
            builder.stat2Value(0); // Valeur indicative pour la UI
        } else {
            // Responsable ou Admin
            builder.infoSupplementaire("Supervision Système");
            builder.stat1Label("Comptes Utilisateurs");
            builder.stat1Value(utilisateurRepository.count());
            builder.stat2Label("Nouvelles Demandes");
            builder.stat2Value(demandeRepository.countByStatut(StatutDemande.NOUVEAU));
        }

        return builder.build();
    }

    @Transactional
    public void changerMotDePasse(Long idUtilisateur, MotDePasseDto dto) {
        Utilisateur u = utilisateurRepository.findById(idUtilisateur)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

        if (!passwordEncoder.matches(dto.getAncienMdp(), u.getMotDePasse())) {
            throw new RuntimeException("L'ancien mot de passe est incorrect.");
        }

        u.setMotDePasse(passwordEncoder.encode(dto.getNouveauMdp()));
        utilisateurRepository.save(u);
    }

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