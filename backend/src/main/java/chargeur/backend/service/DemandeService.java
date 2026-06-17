package chargeur.backend.service;

import chargeur.backend.Dao.DemandeRepository;
import chargeur.backend.Dao.EquipementRepository;
import chargeur.backend.Dao.UtilisateurRepository;
import chargeur.backend.Model.Demande.Demande;
import chargeur.backend.Model.Users.Demandeur;
import chargeur.backend.Model.Demande.Equipement;
import chargeur.backend.Model.Users.Utilisateur;
import chargeur.backend.enums.StatutDemande;
import chargeur.backend.enums.TypeRole;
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

    // INJECTION DU SERVICE DE NOTIFICATION
    @Autowired
    private NotificationService notificationService;

    public Demande creerDemande(Long idDemandeur, Long idEquipement, String description) {
        if (description == null || description.trim().isEmpty()) {
            throw new IllegalArgumentException("La description de la panne est obligatoire.");
        }
        Equipement equipement = equipementRepository.findById(idEquipement)
                .orElseThrow(() -> new IllegalArgumentException("Équipement introuvable avec l'ID : " + idEquipement));

        Demandeur demandeur = (Demandeur) utilisateurRepository.findById(idDemandeur)
                .orElseThrow(() -> new IllegalArgumentException("Demandeur introuvable avec l'ID : " + idDemandeur));

        Demande nouvelleDemande = new Demande();
        nouvelleDemande.setDescription(description);
        nouvelleDemande.setEquipement(equipement);
        nouvelleDemande.setDemandeur(demandeur);
        nouvelleDemande.setDateDemande(LocalDateTime.now());
        nouvelleDemande.setStatut(StatutDemande.NOUVEAU);

        Demande savedDemande = demandeRepository.save(nouvelleDemande);

        // DÉCLENCHEUR : On alerte tous les responsables
        List<Utilisateur> responsables = utilisateurRepository.findByRole(TypeRole.RESPONSABLE);
        for (Utilisateur resp : responsables) {
            notificationService.envoyerNotification(
                    resp,
                    "Nouvelle demande (TKT-" + savedDemande.getIdDemande() + ") signalée par " + demandeur.getNom() + " " + demandeur.getPrenom() + "."
            );
        }

        return savedDemande;
    }

    public List<Demande> obtenirToutesLesDemandes() {
        return demandeRepository.findAll();
    }

    public List<Demande> obtenirDemandesParStatut(StatutDemande statut) {
        return demandeRepository.findByStatut(statut);
    }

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

    public Demande mettreAJourStatut(Long idDemande, StatutDemande nouveauStatut) {
        Demande demande = obtenirDemandeParId(idDemande);
        demande.setStatut(nouveauStatut);
        return demandeRepository.save(demande);
    }

    public void supprimerDemande(Long idDemande) {
        if (!demandeRepository.existsById(idDemande)) {
            throw new IllegalArgumentException("Impossible de supprimer : Demande introuvable avec l'ID : " + idDemande);
        }
        demandeRepository.deleteById(idDemande);
    }
}