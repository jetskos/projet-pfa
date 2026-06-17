package chargeur.backend.Config.Seeder;

import chargeur.backend.Dao.DemandeRepository;
import chargeur.backend.Dao.EquipementRepository;
import chargeur.backend.Dao.PieceRechangeRepository;
import chargeur.backend.Dao.UtilisateurRepository;
import chargeur.backend.Model.Demande.Demande;
import chargeur.backend.Model.Demande.Equipement;
import chargeur.backend.Model.Intervention.PieceRechange;
import chargeur.backend.Model.Users.Administrateur;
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
            // Ne s'exécute que si la base est vide (premier démarrage)
            if (utilisateurRepository.count() == 0) {

                // ==========================================
                // 1. CRÉATION DES UTILISATEURS
                // ==========================================

                // --- ADMINISTRATEUR ---
                Administrateur admin = new Administrateur();
                admin.setNom("System");
                admin.setPrenom("Admin");
                admin.setEmail("admin@emsi.ma");
                admin.setMotDePasse(passwordEncoder.encode("123456"));
                admin.setRole(TypeRole.ADMINISTRATEUR);
                utilisateurRepository.save(admin);

                // --- DEMANDEURS ---
                Demandeur demandeurIT = new Demandeur();
                demandeurIT.setNom("Benali");
                demandeurIT.setPrenom("Karim");
                demandeurIT.setEmail("karim.benali@emsi.ma");
                demandeurIT.setMotDePasse(passwordEncoder.encode("123456"));
                demandeurIT.setTelephone("0600000001");
                demandeurIT.setDepartement("Département Informatique");
                demandeurIT.setRole(TypeRole.DEMANDEUR);
                utilisateurRepository.save(demandeurIT);

                Demandeur demandeurRH = new Demandeur();
                demandeurRH.setNom("Alaoui");
                demandeurRH.setPrenom("Sara");
                demandeurRH.setEmail("sara.alaoui@emsi.ma");
                demandeurRH.setMotDePasse(passwordEncoder.encode("123456"));
                demandeurRH.setTelephone("0600000002");
                demandeurRH.setDepartement("Ressources Humaines");
                demandeurRH.setRole(TypeRole.DEMANDEUR);
                utilisateurRepository.save(demandeurRH);

                // --- RESPONSABLES ---
                Responsable responsableMain = new Responsable();
                responsableMain.setNom("El Fassi");
                responsableMain.setPrenom("Ahmed");
                responsableMain.setEmail("ahmed.responsable@emsi.ma");
                responsableMain.setMotDePasse(passwordEncoder.encode("123456"));
                responsableMain.setRole(TypeRole.RESPONSABLE);
                utilisateurRepository.save(responsableMain);

                Responsable responsableSec = new Responsable();
                responsableSec.setNom("Mennani");
                responsableSec.setPrenom("Hassan");
                responsableSec.setEmail("hassan.responsable@emsi.ma");
                responsableSec.setMotDePasse(passwordEncoder.encode("123456"));
                responsableSec.setRole(TypeRole.RESPONSABLE);
                utilisateurRepository.save(responsableSec);

                // --- TECHNICIENS ---
                Technicien techServeur = new Technicien();
                techServeur.setNom("Dubois");
                techServeur.setPrenom("Martin");
                techServeur.setEmail("martin.technicien@emsi.ma");
                techServeur.setMotDePasse(passwordEncoder.encode("123456"));
                techServeur.setSpecialite("SERVEUR"); // Correspond au type d'équipement
                techServeur.setDisponibilite(true);
                techServeur.setRole(TypeRole.TECHNICIEN);
                utilisateurRepository.save(techServeur);

                Technicien techReseau = new Technicien();
                techReseau.setNom("Chraibi");
                techReseau.setPrenom("Youssef");
                techReseau.setEmail("youssef.technicien@emsi.ma");
                techReseau.setMotDePasse(passwordEncoder.encode("123456"));
                techReseau.setSpecialite("RESEAU");
                techReseau.setDisponibilite(true);
                techReseau.setRole(TypeRole.TECHNICIEN);
                utilisateurRepository.save(techReseau);

                Technicien techClim = new Technicien();
                techClim.setNom("Lafarge");
                techClim.setPrenom("Sophie");
                techClim.setEmail("sophie.technicien@emsi.ma");
                techClim.setMotDePasse(passwordEncoder.encode("123456"));
                techClim.setSpecialite("CLIMATISATION");
                techClim.setDisponibilite(true);
                techClim.setRole(TypeRole.TECHNICIEN);
                utilisateurRepository.save(techClim);

                // ==========================================
                // 2. CRÉATION DES ÉQUIPEMENTS
                // ==========================================
                Equipement eqServeur = new Equipement();
                eqServeur.setNom("Serveur Web Principal");
                eqServeur.setReference("SRV-2026-X1");
                eqServeur.setType("SERVEUR");
                eqServeur.setLocalisation("Salle Baie Vitrée 1");
                eqServeur.setEtat("EN_MARCHE");
                eqServeur.setDateMiseEnService(LocalDate.now().minusYears(1));
                equipementRepository.save(eqServeur);

                Equipement eqReseau = new Equipement();
                eqReseau.setNom("Switch Core Cisco 48 Ports");
                eqReseau.setReference("SW-CISCO-CORE");
                eqReseau.setType("RESEAU");
                eqReseau.setLocalisation("Local Technique Étage 2");
                eqReseau.setEtat("EN_MARCHE");
                eqReseau.setDateMiseEnService(LocalDate.now().minusYears(3));
                equipementRepository.save(eqReseau);

                Equipement eqClim = new Equipement();
                eqClim.setNom("Climatiseur de précision Liebert");
                eqClim.setReference("CLIM-DATACENTER-01");
                eqClim.setType("CLIMATISATION");
                eqClim.setLocalisation("Salle Serveurs Principale");
                eqClim.setEtat("EN_PANNE");
                eqClim.setDateMiseEnService(LocalDate.now().minusYears(5));
                equipementRepository.save(eqClim);

                // ==========================================
                // 3. CRÉATION DES DEMANDES EN ATTENTE
                // ==========================================
                if (demandeRepository.count() == 0) {
                    Demande demande1 = new Demande();
                    demande1.setDemandeur(demandeurIT);
                    demande1.setEquipement(eqServeur);
                    demande1.setDescription("Le serveur fait un bruit mécanique anormal et chauffe.");
                    demande1.setDateDemande(LocalDateTime.now().minusDays(1));
                    demande1.setStatut(StatutDemande.NOUVEAU);
                    demandeRepository.save(demande1);

                    Demande demande2 = new Demande();
                    demande2.setDemandeur(demandeurRH);
                    demande2.setEquipement(eqReseau);
                    demande2.setDescription("Plus de connexion internet dans le bureau RH.");
                    demande2.setDateDemande(LocalDateTime.now().minusHours(2));
                    demande2.setStatut(StatutDemande.NOUVEAU);
                    demandeRepository.save(demande2);

                    Demande demande3 = new Demande();
                    demande3.setDemandeur(demandeurIT);
                    demande3.setEquipement(eqClim);
                    demande3.setDescription("Fuite d'eau détectée sous le bloc de climatisation du Datacenter.");
                    demande3.setDateDemande(LocalDateTime.now().minusMinutes(30));
                    demande3.setStatut(StatutDemande.NOUVEAU);
                    demandeRepository.save(demande3);
                }

                // ==========================================
                // 4. CRÉATION DU STOCK DE PIÈCES DE RECHANGE
                // ==========================================
                if (pieceRechangeRepository.count() == 0) {
                    PieceRechange ventilateur = new PieceRechange();
                    ventilateur.setNom("Ventilateur Serveur 120mm");
                    ventilateur.setReference("VENT-120");
                    ventilateur.setQuantiteEnStock(5);
                    pieceRechangeRepository.save(ventilateur);

                    PieceRechange cable = new PieceRechange();
                    cable.setNom("Câble RJ45 Cat6 (10m)");
                    cable.setReference("CBL-RJ45-10M");
                    cable.setQuantiteEnStock(50);
                    pieceRechangeRepository.save(cable);

                    PieceRechange filtre = new PieceRechange();
                    filtre.setNom("Filtre à air Climatisation");
                    filtre.setReference("FLT-CLIM-01");
                    filtre.setQuantiteEnStock(2);
                    pieceRechangeRepository.save(filtre);

                    PieceRechange pateThermique = new PieceRechange();
                    pateThermique.setNom("Seringue Pâte Thermique");
                    pateThermique.setReference("PATE-THERM-4G");
                    pateThermique.setQuantiteEnStock(15);
                    pieceRechangeRepository.save(pateThermique);
                }

                System.out.println("✅ Base de données initialisée avec succès (Mode Complet) !");
            }
        };
    }
}