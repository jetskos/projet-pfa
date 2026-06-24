package chargeur.backend.Dao;

import chargeur.backend.Model.Intervention.Intervention;
import chargeur.backend.enums.StatutIntervention;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InterventionRepository extends JpaRepository<Intervention, Long> {
    // Pour le tableau de bord du technicien (voir ses missions)
    List<Intervention> findByTechnicien_IdUtilisateur(Long idTechnicien);

    // Pour le tableau de bord du responsable (voir ce qui est en cours)
    List<Intervention> findByStatut(StatutIntervention statut);

    //Compter les interventions actives d'un technicien
    long countByTechnicien_IdUtilisateurAndStatut(Long idTechnicien, StatutIntervention statut);
    long countByTechnicien_IdUtilisateur(Long idTechnicien);
}