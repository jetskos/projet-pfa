package chargeur.backend.Dao;

import chargeur.backend.Model.Rapport;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface RapportRepository extends JpaRepository<Rapport, Long> {
    boolean existsByIntervention_IdIntervention(Long idIntervention);

    Optional<Object> findByIntervention_IdIntervention(Long idIntervention);

}