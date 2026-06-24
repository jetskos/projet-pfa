package chargeur.backend.service.Auth;

import chargeur.backend.Dao.UtilisateurRepository;
import chargeur.backend.Dto.Auth.AuthenticationRequest;
import chargeur.backend.Dto.Auth.AuthenticationResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AuthenticationService {

    private final UtilisateurRepository repository;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    public AuthenticationResponse authentifier(AuthenticationRequest request) {
        // 1. Spring Security vérifie l'email et le mot de passe crypté
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getMotDePasse()
                )
        );

        // 2. Si on arrive ici, le mot de passe est bon ! On récupère l'utilisateur.
        var utilisateur = repository.findByEmail(request.getEmail())
                .orElseThrow();

        // 3.toutes les informations utiles dans le JWT
        Map<String, Object> extraClaims = new HashMap<>();
        extraClaims.put("role", utilisateur.getAuthorities().toString());
        extraClaims.put("id", utilisateur.getIdUtilisateur());
        extraClaims.put("nom", utilisateur.getNom());
        extraClaims.put("prenom", utilisateur.getPrenom());


        // 4. On génère le Token avec ces nouvelles informations
        var jwtToken = jwtService.generateToken(extraClaims, utilisateur);

        // 5. On le renvoie au frontend
        return AuthenticationResponse.builder()
                .token(jwtToken)
                .build();
    }
}