package chargeur.backend.Dao;

import chargeur.backend.Model.Users.Technicien;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TechnicienRepository extends JpaRepository<Technicien, Long> {
    // Trouve tous les techniciens actuellement disponibles
    List<Technicien> findByDisponibiliteTrue();

    // Trouve les techniciens par spécialité
    List<Technicien> findBySpecialite(String specialite);
}