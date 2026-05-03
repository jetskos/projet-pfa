package chargeur.backend.Dao;

import chargeur.backend.Model.Intervention.MaintenancePreventive;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface MaintenancePreventiveRepository extends JpaRepository<MaintenancePreventive, Long> {
    // Trouve toutes les maintenances qui doivent être faites avant une certaine date (ex: les alertes du mois)
    List<MaintenancePreventive> findByProchaineEcheanceBefore(LocalDate date);
}