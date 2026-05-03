package chargeur.backend.service;

import chargeur.backend.Dao.DemandeRepository;
import chargeur.backend.Dao.EquipementRepository;
import chargeur.backend.Dao.UtilisateurRepository;
import chargeur.backend.Model.Demande.Demande;
import chargeur.backend.Model.Users.Demandeur;
import chargeur.backend.Model.Demande.Equipement;
import chargeur.backend.enums.StatutDemande;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class DemandeService {

    @Autowired
    private DemandeRepository demandeRepository;

    @Autowired
    private EquipementRepository equipementRepository;

    @Autowired
    private UtilisateurRepository utilisateurRepository;

    public Demande creerDemande(Long idDemandeur, Long idEquipement, String description) {
        // 1. Basic Validation
        if (description == null || description.trim().isEmpty()) {
            throw new IllegalArgumentException("La description de la panne est obligatoire.");
        }
        // 2. Business Validation: Ensure the equipment and the user actually exist in the DB
        Equipement equipement = equipementRepository.findById(idEquipement)
                .orElseThrow(() -> new IllegalArgumentException("Équipement introuvable avec l'ID : " + idEquipement));

        // Note: We cast to Demandeur because we specifically need the employee making the request
        Demandeur demandeur = (Demandeur) utilisateurRepository.findById(idDemandeur)
                .orElseThrow(() -> new IllegalArgumentException("Demandeur introuvable avec l'ID : " + idDemandeur));
        // 3. Apply Business Rules
        Demande nouvelleDemande = new Demande();
        nouvelleDemande.setDescription(description);
        nouvelleDemande.setEquipement(equipement);
        nouvelleDemande.setDemandeur(demandeur);

        // The system automatically stamps the date and forces the status to NOUVEAU
        nouvelleDemande.setDateDemande(LocalDateTime.now());
        nouvelleDemande.setStatut(StatutDemande.NOUVEAU);

        // 4. Save to Database
        return demandeRepository.save(nouvelleDemande);
    }

    /**
     * Fetching data for the Responsable dashboard
     */
    public List<Demande> obtenirToutesLesDemandes() {
        return demandeRepository.findAll();
    }

    public List<Demande> obtenirDemandesParStatut(StatutDemande statut) {
        return demandeRepository.findByStatut(statut);
    }

    /**
     * Fetching a single specific request (and throwing an error if it doesn't exist)
     */
    public Demande obtenirDemandeParId(Long id) {
        return demandeRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Demande introuvable avec l'ID : " + id));
    }

    public List<Demande> obtenirDemandesParUtilisateur(Long idDemandeur) {
        if (idDemandeur == null) {
            throw new IllegalArgumentException("L'ID du demandeur ne peut pas être nul.");
        }
        return demandeRepository.findByDemandeur_IdUtilisateur(idDemandeur);
    }

    /**
     * Updating the status of an existing request
     */
    public Demande mettreAJourStatut(Long idDemande, StatutDemande nouveauStatut) {
        // This is a great practice to avoid writing the same error-checking code twice.
        Demande demande = obtenirDemandeParId(idDemande);
        demande.setStatut(nouveauStatut);
        // Save automatically acts as an update because the Demande already has an ID
        return demandeRepository.save(demande);
    }

    /**
     * Deleting a request
     */
    public void supprimerDemande(Long idDemande) {
        // First, check if it actually exists to prevent database errors
        if (!demandeRepository.existsById(idDemande)) {
            throw new IllegalArgumentException("Impossible de supprimer : Demande introuvable avec l'ID : " + idDemande);
        }

        demandeRepository.deleteById(idDemande);
    }

}