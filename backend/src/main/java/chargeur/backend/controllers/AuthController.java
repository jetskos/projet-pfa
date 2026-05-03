package chargeur.backend.controllers;

import chargeur.backend.Dto.Auth.AuthenticationRequest;
import chargeur.backend.Dto.Auth.AuthenticationResponse;
import chargeur.backend.service.Auth.AuthenticationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthenticationService service;

    @PostMapping("/login")
    public ResponseEntity<AuthenticationResponse> authentifier(
            @RequestBody AuthenticationRequest request
    ) {
        return ResponseEntity.ok(service.authentifier(request));
    }
}