package chargeur.backend.Model.Users;

import chargeur.backend.enums.TypeRole;
import jakarta.persistence.*;
import lombok.Data;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;

@Entity
@Data
@Inheritance(strategy = InheritanceType.JOINED)
public abstract class Utilisateur implements UserDetails {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    protected Long idUtilisateur;

    protected String nom;
    protected String prenom;

    @Column(unique = true, nullable = false)
    protected String email;

    @Column(nullable = false)
    protected String motDePasse;

    protected String telephone;

    @Enumerated(EnumType.STRING)
    protected TypeRole role;

    // =========================================================
    // MÉTHODES DE L'INTERFACE UserDetails (SPRING SECURITY)
    // =========================================================
    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        // Transforme ton TypeRole (ex: "ADMINISTRATEUR") en une "Autorité" comprise par Spring
        return List.of(new SimpleGrantedAuthority(this.role.name()));
    }

    @Override
    public String getPassword() {
        return motDePasse; // Spring Security utilisera ceci pour comparer les mots de passe
    }

    @Override
    public String getUsername() {
        return email; // Dans notre application, l'email sert d'identifiant de connexion !
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return true; // Le compte est actif par défaut
    }

}