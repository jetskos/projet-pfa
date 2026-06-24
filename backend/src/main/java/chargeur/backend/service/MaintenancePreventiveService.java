package chargeur.backend.service;

import chargeur.backend.Dao.EquipementRepository;
import chargeur.backend.Dao.MaintenancePreventiveRepository;
import chargeur.backend.Dao.TechnicienRepository;
import chargeur.backend.Dto.MaintenancePreventiveRequestDto;
import chargeur.backend.Model.Demande.Equipement;
import chargeur.backend.Model.Intervention.MaintenancePreventive;
import chargeur.backend.Model.Users.Technicien;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MaintenancePreventiveService {

    private final MaintenancePreventiveRepository maintenanceRepository;
    private final EquipementRepository equipementRepository;

    private final TechnicienRepository technicienRepository; // Ajoute cette dépendance
    public MaintenancePreventive planifier(MaintenancePreventiveRequestDto dto) {
        Equipement equipement = equipementRepository.findById(dto.getIdEquipement())
                .orElseThrow(() -> new RuntimeException("Équipement introuvable"));

        MaintenancePreventive plan = new MaintenancePreventive();
        plan.setEquipement(equipement);
        plan.setPeriodicite(dto.getPeriodicite());
        plan.setProchaineEcheance(dto.getProchaineEcheance());
        plan.setTypeDeControle(dto.getTypeDeControle());

        // FIX : Vérification stricte contre le null
        if (dto.getIdTechnicien() != null) {
            Technicien tech = technicienRepository.findById(dto.getIdTechnicien())
                    .orElseThrow(() -> new RuntimeException("Technicien introuvable"));
            plan.setTechnicien(tech);
        } else {
            plan.setTechnicien(null);
        }

        return maintenanceRepository.save(plan);
    }
    // Le tableau de bord : Obtenir les alertes pour les maintenances qui arrivent à échéance
    public List<MaintenancePreventive> getAlertesMoisCourant() {
        // On récupère toutes les tâches dont l'échéance est avant la fin du mois
        LocalDate finDuMois = LocalDate.now().plusDays(30);
        return maintenanceRepository.findByProchaineEcheanceBefore(finDuMois);
    }
}