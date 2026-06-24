package chargeur.backend.Dao;

import chargeur.backend.Model.Demande.Demande;
import chargeur.backend.enums.StatutDemande;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DemandeRepository extends JpaRepository<Demande, Long> {
    // Permet au responsable de voir uniquement les nouvelles demandes
    List<Demande> findByStatut(StatutDemande statut);

    // Permet à un employé de voir son historique
    List<Demande> findByDemandeur_IdUtilisateur(Long idDemandeur);

    boolean existsByDemandeur_IdUtilisateur(Long id);

    long countByDemandeur_IdUtilisateur(Long idDemandeur);
    long countByStatut(StatutDemande statut);
}