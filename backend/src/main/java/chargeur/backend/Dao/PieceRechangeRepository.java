package chargeur.backend.Dao;

import chargeur.backend.Model.Intervention.PieceRechange;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PieceRechangeRepository extends JpaRepository<PieceRechange, Long> {
    // Very useful to trigger alerts when stock is running low
    List<PieceRechange> findByQuantiteEnStockLessThanEqual(Integer seuil);
}