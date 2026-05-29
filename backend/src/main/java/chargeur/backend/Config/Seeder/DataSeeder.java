package chargeur.backend.Config.Seeder;

import chargeur.backend.Dao.DemandeRepository;
import chargeur.backend.Dao.EquipementRepository;
import chargeur.backend.Dao.PieceRechangeRepository;
import chargeur.backend.Dao.UtilisateurRepository;
import chargeur.backend.Model.Demande.Demande;
import chargeur.backend.Model.Demande.Equipement;
import chargeur.backend.Model.Intervention.PieceRechange;
import chargeur.backend.Model.Users.Demandeur;
import chargeur.backend.Model.Users.Responsable;
import chargeur.backend.Model.Users.Technicien;
import chargeur.backend.enums.StatutDemande;
import chargeur.backend.enums.TypeRole;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner initDatabase(
            UtilisateurRepository utilisateurRepository,
            EquipementRepository equipementRepository,
            DemandeRepository demandeRepository,
            PasswordEncoder passwordEncoder,
            PieceRechangeRepository pieceRechangeRepository
    ) {
        return args -> {
            // Ne s'exécute que si la base est vide
            if (utilisateurRepository.count() == 0) {

                // 1. Créer le Demandeur (ID 1)
                Demandeur demandeur = new Demandeur();
                demandeur.setNom("Benali");
                demandeur.setPrenom("Karim");
                demandeur.setEmail("karim.benali@emsi.ma");
                demandeur.setMotDePasse(passwordEncoder.encode("123456"));
                demandeur.setTelephone("0600000000");
                demandeur.setDepartement("Département Informatique");
                demandeur.setRole(TypeRole.DEMANDEUR);
                utilisateurRepository.save(demandeur);

                // 2. Créer le Responsable (ID 2)
                Responsable responsable = new Responsable();
                responsable.setNom("El Fassi");
                responsable.setPrenom("Ahmed");
                responsable.setEmail("ahmed.responsable@emsi.ma");
                responsable.setMotDePasse(passwordEncoder.encode("123456"));
                responsable.setRole(TypeRole.RESPONSABLE);
                utilisateurRepository.save(responsable);

                // 3. Créer le Technicien (ID 3)
                Technicien technicien = new Technicien();
                technicien.setNom("Dubois");
                technicien.setPrenom("Martin");
                technicien.setEmail("martin.technicien@emsi.ma");
                technicien.setMotDePasse(passwordEncoder.encode("123456"));
                technicien.setSpecialite("Maintenance Serveurs");
                technicien.setDisponibilite(true);
                technicien.setRole(TypeRole.TECHNICIEN);
                utilisateurRepository.save(technicien);

                // 4. Créer l'Équipement (ID 1)
                Equipement equipement = new Equipement();
                equipement.setNom("Serveur Web Principal");
                equipement.setReference("SRV-2026-X1");
                equipement.setType("Serveur");
                equipement.setLocalisation("Salle Baie Vitrée 1");
                equipement.setEtat("EN_MARCHE");
                equipement.setDateMiseEnService(LocalDate.now().minusYears(1));
                equipementRepository.save(equipement);

                // 5. Créer automatiquement une Demande en attente (ID 1)
                if (demandeRepository.count() == 0) {
                    Demande demande = new Demande();
                    demande.setDemandeur(demandeur);
                    demande.setEquipement(equipement);
                    demande.setDescription("Le serveur fait un bruit bizarre et le ventilateur est arrêté.");
                    demande.setDateDemande(LocalDateTime.now());
                    demande.setStatut(StatutDemande.NOUVEAU);
                    demandeRepository.save(demande);
                }

                System.out.println("✅ Base de données initialisée avec succès pour le test d'Intervention !");
            }
            // Créer une pièce de rechange (Stock initial : 5)
            if (pieceRechangeRepository.count() == 0) {
                PieceRechange ventilateur = new PieceRechange();
                ventilateur.setNom("Ventilateur Serveur 120mm");
                ventilateur.setReference("VENT-120");
                ventilateur.setQuantiteEnStock(5); // <--
                pieceRechangeRepository.save(ventilateur);
            }
        };

    }
}