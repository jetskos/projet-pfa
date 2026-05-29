package chargeur.backend.Config.Auth;

import chargeur.backend.service.Auth.JwtService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final UserDetailsService userDetailsService;

    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain
    ) throws ServletException, IOException {

        final String authHeader = request.getHeader("Authorization");
        final String jwt;
        final String userEmail;

        // 1. Si la requête n'a pas de token (ou s'il ne commence pas par "Bearer "), on laisse passer
        // (Spring Security bloquera la requête plus tard si elle nécessitait d'être connecté).
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        // 2. On coupe les 7 premiers caractères ("Bearer ") pour récupérer juste le token
        jwt = authHeader.substring(7);
        userEmail = jwtService.extractUsername(jwt);

        // 3. Si on a trouvé un email et que l'utilisateur n'est pas encore connecté dans ce contexte
        if (userEmail != null && SecurityContextHolder.getContext().getAuthentication() == null) {

            // On cherche l'utilisateur dans la base de données
            UserDetails userDetails = this.userDetailsService.loadUserByUsername(userEmail);

            // 4. Si le token est valide, on dit officiellement à Spring : "Cet utilisateur est connecté !"
            if (jwtService.isTokenValid(jwt, userDetails)) {
                UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                        userDetails,
                        null,
                        userDetails.getAuthorities()
                );
                authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

                // Sauvegarde de la session de sécurité
                SecurityContextHolder.getContext().setAuthentication(authToken);
            }
        }

        // Passe à la suite de la requête
        filterChain.doFilter(request, response);
    }
}