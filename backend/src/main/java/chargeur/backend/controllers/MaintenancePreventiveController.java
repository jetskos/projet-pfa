package chargeur.backend.controllers;

import chargeur.backend.Dto.MaintenancePreventiveRequestDto;
import chargeur.backend.Model.Intervention.Intervention;
import chargeur.backend.Model.Intervention.MaintenancePreventive;
import chargeur.backend.service.InterventionService;
import chargeur.backend.service.MaintenancePreventiveService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/maintenance-preventive")
@RequiredArgsConstructor
public class MaintenancePreventiveController {

    private final MaintenancePreventiveService maintenanceService;
    private final InterventionService interventionService;

    @PreAuthorize("hasAnyAuthority('RESPONSABLE', 'ADMINISTRATEUR')")
    @PostMapping("/planifier")
    public ResponseEntity<MaintenancePreventive> planifier(@RequestBody MaintenancePreventiveRequestDto request) {
        return ResponseEntity.ok(maintenanceService.planifier(request));
    }

    @PreAuthorize("hasAnyAuthority('RESPONSABLE', 'ADMINISTRATEUR')")
    @GetMapping("/alertes")
    public ResponseEntity<List<MaintenancePreventive>> getAlertes() {
        return ResponseEntity.ok(maintenanceService.getAlertesMoisCourant());
    }
    // Dans InterventionController.java
    @GetMapping("/mes-missions/{idTechnicien}")
    public ResponseEntity<List<Intervention>> getMissions(@PathVariable Long idTechnicien) {
        return ResponseEntity.ok(interventionService.findByTechnicien(idTechnicien));
    }
}