package chargeur.backend.service;

import chargeur.backend.Dao.EquipementRepository;
import chargeur.backend.Model.Demande.Equipement;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class EquipementService {

    private final EquipementRepository equipementRepository;

    // Ajouter un nouvel équipement
    public Equipement ajouterEquipement(Equipement equipement) {
        // Par défaut, quand on ajoute un équipement, il est fonctionnel
        equipement.setEtat("EN_MARCHE");
        return equipementRepository.save(equipement);
    }

    // Récupérer la liste de tous les équipements
    public List<Equipement> getAllEquipements() {
        return equipementRepository.findAll();
    }
}