package chargeur.backend.service;

import chargeur.backend.Dao.InterventionRepository;
import chargeur.backend.Dao.PieceRechangeRepository;
import chargeur.backend.Dao.RapportRepository;
import chargeur.backend.Dto.RapportRequestDto;
import chargeur.backend.Dto.RapportResponseDto;
import chargeur.backend.Model.Intervention.Intervention;
import chargeur.backend.Model.Intervention.PieceRechange;
import chargeur.backend.Model.Rapport;
import chargeur.backend.enums.StatutIntervention;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RapportService {

    private final RapportRepository rapportRepository;
    private final InterventionRepository interventionRepository;
    private final PieceRechangeRepository pieceRepository;

    @Transactional
    public RapportResponseDto soumettreRapport(RapportRequestDto dto) {

        // 1. VÉRIFICATION DE SÉCURITÉ : Empêcher le doublon avant l'insertion
        if (rapportRepository.existsByIntervention_IdIntervention(dto.getIdIntervention())) {
            throw new RuntimeException("Un rapport existe déjà pour cette intervention.");
        }

        // 2. Récupération de l'intervention
        Intervention intervention = interventionRepository.findById(dto.getIdIntervention())
                .orElseThrow(() -> new RuntimeException("Intervention introuvable"));

        // 3. Création du rapport
        Rapport rapport = new Rapport();
        rapport.setIntervention(intervention);
        rapport.setDateRapport(LocalDateTime.now());
        rapport.setResume(dto.getResume());
        rapport.setActionsRealisees(dto.getActionsRealisees());
        rapport.setDureeMinutes(dto.getDureeMinutes());
        rapport.setObservations(dto.getObservations());
        rapport.setResultat(dto.getResultat());

        // 4. Gestion du stock
        List<PieceRechange> piecesUtilisees = new ArrayList<>();
        if (dto.getIdsPiecesConsommees() != null) {
            for (Long idPiece : dto.getIdsPiecesConsommees()) {
                PieceRechange piece = pieceRepository.findById(idPiece)
                        .orElseThrow(() -> new RuntimeException("Pièce introuvable"));
                if (piece.getQuantiteEnStock() > 0) {
                    piece.setQuantiteEnStock(piece.getQuantiteEnStock() - 1);
                    pieceRepository.save(piece);
                    piecesUtilisees.add(piece);
                } else {
                    throw new RuntimeException("Stock insuffisant pour : " + piece.getNom());
                }
            }
        }
        rapport.setPiecesConsommees(piecesUtilisees);

        // 5. Clôture
        intervention.setStatut(StatutIntervention.TERMINE);
        interventionRepository.save(intervention);

        Rapport savedRapport = rapportRepository.save(rapport);

        return RapportResponseDto.builder()
                .idRapport(savedRapport.getIdRapport())
                .resume(savedRapport.getResume())
                .statutIntervention(intervention.getStatut().name())
                .build();
    }

    public List<Rapport> getAllRapports() {
        return rapportRepository.findAll();
    }
    @Transactional
    public void approuverRapport(Long idRapport) {
        Rapport rapport = rapportRepository.findById(idRapport)
                .orElseThrow(() -> new RuntimeException("Rapport introuvable avec l'ID : " + idRapport));

        // Utilisation de Boolean.TRUE.equals() pour éviter le NullPointerException
        // si la valeur en base de données est NULL pour les anciens enregistrements.
        if (Boolean.TRUE.equals(rapport.getEstApprouve())) {
            throw new RuntimeException("Ce rapport a déjà été approuvé.");
        }

        rapport.setEstApprouve(true);
        rapportRepository.save(rapport);
    }
}