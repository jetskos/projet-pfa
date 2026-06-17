package chargeur.backend.Dao;

import chargeur.backend.Model.Users.Utilisateur;
import chargeur.backend.enums.TypeRole;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UtilisateurRepository extends JpaRepository<Utilisateur, Long> {
    Optional<Utilisateur> findByEmail(String email);
    List<Utilisateur> findByRole(TypeRole role);
    void deleteById(Long id);
}