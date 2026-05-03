package chargeur.backend.service.Auth;

import chargeur.backend.Dao.UtilisateurRepository;
import chargeur.backend.Dto.Auth.AuthenticationRequest;
import chargeur.backend.Dto.Auth.AuthenticationResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Service;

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

        // 2. Si on arrive ici, c'est que le mot de passe est bon ! On récupère l'utilisateur.
        var utilisateur = repository.findByEmail(request.getEmail())
                .orElseThrow();

        // 3. On génère le Token JWT (Le fameux badge VIP)
        var jwtToken = jwtService.generateToken(utilisateur);

        // 4. On le renvoie au frontend
        return AuthenticationResponse.builder()
                .token(jwtToken)
                .build();
    }
}