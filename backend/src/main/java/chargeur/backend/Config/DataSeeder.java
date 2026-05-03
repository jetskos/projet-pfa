package chargeur.backend.Config;

import chargeur.backend.Dao.EquipementRepository;
import chargeur.backend.Dao.UtilisateurRepository;
import chargeur.backend.Model.*;
import chargeur.backend.Model.Demande.Equipement;
import chargeur.backend.Model.Users.Demandeur;
import chargeur.backend.enums.TypeRole; // <-- FIX 1: Imported TypeRole
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder; // <-- FIX 2: Imported PasswordEncoder

import java.time.LocalDate;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner initDatabase(
            UtilisateurRepository utilisateurRepository,
            EquipementRepository equipementRepository,
            PasswordEncoder passwordEncoder // <-- FIX 3: Injected the encoder here!
    ) {
        return args -> {
            // 1. Create a test user ONLY if the database is empty
            if (utilisateurRepository.count() == 0) {
                Demandeur testUser = new Demandeur();
                testUser.setNom("Benali");
                testUser.setPrenom("Karim");
                testUser.setEmail("karim.benali@emsi.ma");

                // Now passwordEncoder is recognized!
                testUser.setMotDePasse(passwordEncoder.encode("123456"));

                testUser.setTelephone("0600000000");
                testUser.setDepartement("Département Informatique");
                testUser.setRole(TypeRole.DEMANDEUR);

                utilisateurRepository.save(testUser);
                System.out.println("✅ Utilisateur de test créé avec l'ID: " + testUser.getIdUtilisateur());
            }

            // 2. Create a test equipment ONLY if the database is empty
            if (equipementRepository.count() == 0) {
                Equipement testEq = new Equipement();
                testEq.setNom("Serveur Web Principal");
                testEq.setReference("SRV-2026-X1");
                testEq.setType("Serveur");
                testEq.setLocalisation("Salle Baie Vitrée 1");
                testEq.setEtat("EN_MARCHE");
                testEq.setDateMiseEnService(LocalDate.now().minusYears(1));

                equipementRepository.save(testEq);
                System.out.println("✅ Équipement de test créé avec l'ID: " + testEq.getIdEquipement());
            }

            System.out.println("🚀 Base de données prête pour les tests API !");
        };
    }
}