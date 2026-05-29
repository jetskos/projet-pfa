package chargeur.backend.service;

import chargeur.backend.Dao.EquipementRepository;
import chargeur.backend.Model.Demande.Equipement;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class EquipementService {

    private final EquipementRepository equipementRepository;

    public Equipement ajouterEquipement(Equipement equipement) {
        return equipementRepository.save(equipement);
    }

    public List<Equipement> getAllEquipements() {
        return equipementRepository.findAll();
    }

    @Transactional
    public Equipement modifierEquipement(Long id, Equipement details) {
        Equipement equipement = equipementRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Équipement introuvable avec l'ID: " + id));

        equipement.setNom(details.getNom());
        equipement.setReference(details.getReference());
        equipement.setLocalisation(details.getLocalisation());
        equipement.setType(details.getType());
        equipement.setEtat(details.getEtat());

        return equipementRepository.save(equipement);
    }

    @Transactional
    public void supprimerEquipement(Long id) {
        if (!equipementRepository.existsById(id)) {
            throw new RuntimeException("Équipement introuvable avec l'ID: " + id);
        }
        equipementRepository.deleteById(id);
    }
}