package chargeur.backend.service;

import chargeur.backend.Dao.DemandeRepository;
import chargeur.backend.Dao.InterventionRepository;
import chargeur.backend.Dao.PieceRechangeRepository;
import chargeur.backend.Dao.RapportRepository;
import chargeur.backend.Dto.Rapport.RapportRequestDto;
import chargeur.backend.Dto.Rapport.RapportResponseDto;
import chargeur.backend.Model.Demande.Demande;
import chargeur.backend.Model.Intervention.Intervention;
import chargeur.backend.Model.Intervention.PieceRechange;
import chargeur.backend.Model.Rapport;
import chargeur.backend.enums.StatutDemande;
import chargeur.backend.enums.StatutIntervention;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RapportService {

    private final RapportRepository rapportRepository;
    private final InterventionRepository interventionRepository;
    private final PieceRechangeRepository pieceRepository;
    private final DemandeRepository demandeRepository;

    private final NotificationService notificationService;

    @Transactional
    public RapportResponseDto soumettreRapport(RapportRequestDto dto) {

        if (rapportRepository.existsByIntervention_IdIntervention(dto.getIdIntervention())) {
            throw new RuntimeException("Un rapport existe déjà pour cette intervention.");
        }

        Intervention intervention = interventionRepository.findById(dto.getIdIntervention())
                .orElseThrow(() -> new RuntimeException("Intervention introuvable"));

        Rapport rapport = new Rapport();
        rapport.setIntervention(intervention);
        rapport.setDateRapport(LocalDateTime.now());
        rapport.setResume(dto.getResume());
        rapport.setActionsRealisees(dto.getActionsRealisees());
        rapport.setDureeMinutes(dto.getDureeMinutes());
        rapport.setObservations(dto.getObservations());
        rapport.setResultat(dto.getResultat());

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

        intervention.setStatut(StatutIntervention.TERMINE);
        interventionRepository.save(intervention);

        Rapport savedRapport = rapportRepository.save(rapport);

        // --- DÉCLENCHEURS : AVERTIR DEMANDEUR & RESPONSABLE ---

        //  On vérifie si c'est une intervention corrective (avec demande) pour éviter un NullPointerException
        if (intervention.getDemande() != null) {
            notificationService.envoyerNotification(
                    intervention.getDemande().getDemandeur(),
                    "Votre incident sur l'équipement '" + intervention.getDemande().getEquipement().getNom() + "' est résolu."
            );
        }

        notificationService.envoyerNotification(
                intervention.getResponsable(),
                "Le technicien " + intervention.getTechnicien().getNom() + " a soumis le rapport de clôture pour l'intervention INT-" + intervention.getIdIntervention() + "."
        );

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

        if (Boolean.TRUE.equals(rapport.getEstApprouve())) {
            throw new RuntimeException("Ce rapport a déjà été approuvé.");
        }

        // 1. Approuver le rapport
        rapport.setEstApprouve(true);
        rapportRepository.save(rapport);

        // 2. Clôturer la Demande associée (Pour que ton ticket passe en "Terminé" dans React)
        Intervention intervention = rapport.getIntervention();
        if (intervention != null && intervention.getDemande() != null) {
            Demande demande = intervention.getDemande();

            // On met à jour le statut du ticket initial
            demande.setStatut(StatutDemande.TERMINE);

            demandeRepository.save(demande);

            // Une dernière notification au client pour lui dire que c'est validé
            notificationService.envoyerNotification(
                    demande.getDemandeur(),
                    "Votre ticket TKT-" + demande.getIdDemande() + " a été officiellement clôturé par le Responsable Maintenance."
            );
        }
    }
}