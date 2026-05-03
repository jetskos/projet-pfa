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

        // 1. Récupération de l'intervention
        Intervention intervention = interventionRepository.findById(dto.getIdIntervention())
                .orElseThrow(() -> new RuntimeException("Intervention introuvable"));

        // 2. Création du rapport
        Rapport rapport = new Rapport();
        rapport.setIntervention(intervention);
        rapport.setDateRapport(LocalDateTime.now());
        rapport.setResume(dto.getResume());
        rapport.setActionsRealisees(dto.getActionsRealisees());
        rapport.setDureeMinutes(dto.getDureeMinutes());
        rapport.setObservations(dto.getObservations());
        rapport.setResultat(dto.getResultat());

        // 3. Gestion experte du STOCK (Le Double Lien)
        List<PieceRechange> piecesUtilisees = new ArrayList<>();

        if (dto.getIdsPiecesConsommees() != null && !dto.getIdsPiecesConsommees().isEmpty()) {
            for (Long idPiece : dto.getIdsPiecesConsommees()) {
                PieceRechange piece = pieceRepository.findById(idPiece)
                        .orElseThrow(() -> new RuntimeException("Pièce introuvable avec ID: " + idPiece));

                // Vérification et déduction du stock
                if (piece.getQuantiteEnStock() > 0) {
                    piece.setQuantiteEnStock(piece.getQuantiteEnStock() - 1);
                    pieceRepository.save(piece); // Sauvegarde du nouveau stock
                    piecesUtilisees.add(piece);
                } else {
                    throw new RuntimeException("Stock insuffisant pour la pièce : " + piece.getNom());
                }
            }
        }
        rapport.setPiecesConsommees(piecesUtilisees);

        // 4. Clôture de l'intervention
        intervention.setStatut(StatutIntervention.TERMINE);
        interventionRepository.save(intervention);

        // 5. Sauvegarde finale du rapport
        Rapport savedRapport = rapportRepository.save(rapport);

        // 6. Construction de la réponse
        List<String> nomsPieces = piecesUtilisees.stream()
                .map(PieceRechange::getNom)
                .collect(Collectors.toList());

        return RapportResponseDto.builder()
                .idRapport(savedRapport.getIdRapport())
                .resume(savedRapport.getResume())
                .statutIntervention(intervention.getStatut().name())
                .dateRapport(savedRapport.getDateRapport())
                .nomsPiecesConsommees(nomsPieces)
                .build();
    }
}