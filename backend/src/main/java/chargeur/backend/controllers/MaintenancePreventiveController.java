package chargeur.backend.controllers;

import chargeur.backend.Dto.MaintenancePreventiveRequestDto;
import chargeur.backend.Model.Intervention.MaintenancePreventive;
import chargeur.backend.service.MaintenancePreventiveService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/maintenance-preventive")
@RequiredArgsConstructor
public class MaintenancePreventiveController {

    private final MaintenancePreventiveService maintenanceService;

    @PostMapping("/planifier")
    public ResponseEntity<MaintenancePreventive> planifier(@RequestBody MaintenancePreventiveRequestDto request) {
        return ResponseEntity.ok(maintenanceService.planifier(request));
    }

    @GetMapping("/alertes")
    public ResponseEntity<List<MaintenancePreventive>> getAlertes() {
        return ResponseEntity.ok(maintenanceService.getAlertesMoisCourant());
    }
}