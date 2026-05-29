package chargeur.backend.util;

import chargeur.backend.Dao.InterventionRepository;
import chargeur.backend.Dao.RapportRepository;
import chargeur.backend.Model.Intervention.Intervention;
import chargeur.backend.Model.Intervention.PieceRechange;
import chargeur.backend.Model.Rapport;
import lombok.RequiredArgsConstructor;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PdfService {

    private final InterventionRepository interventionRepository;
    private final RapportRepository rapportRepository;

    public byte[] genererRapportPdf(Long idIntervention) throws IOException {
        // 1. Récupération de l'entité complète et de son rapport associé
        Intervention intervention = interventionRepository.findById(idIntervention)
                .orElseThrow(() -> new RuntimeException("Intervention introuvable."));

        Rapport rapport = (Rapport) rapportRepository.findByIntervention_IdIntervention(idIntervention).orElse(null);

        try (PDDocument document = new PDDocument()) {
            PDPage page = new PDPage();
            document.addPage(page);

            try (PDPageContentStream contentStream = new PDPageContentStream(document, page)) {
                float margin = 50;
                float yPosition = page.getMediaBox().getHeight() - margin;

                // --- EN-TÊTE DU DOCUMENT ---
                contentStream.beginText();
                contentStream.setFont(PDType1Font.HELVETICA_BOLD, 16);
                contentStream.newLineAtOffset(margin, yPosition);
                contentStream.showText("RAPPORT OFFICIEL D'INTERVENTION TECHNIQUE");
                contentStream.endText();

                yPosition -= 20;
                contentStream.moveTo(margin, yPosition);
                contentStream.lineTo(page.getMediaBox().getWidth() - margin, yPosition);
                contentStream.stroke();
                yPosition -= 30;

                // --- SECTION 1 : INFORMATIONS GÉNÉRALES ---
                yPosition = writeSectionTitle(contentStream, "1. IDENTIFICATION DU TICKET", margin, yPosition);
                yPosition = writeText(contentStream, "Référence : INT-" + intervention.getIdIntervention(), margin, yPosition);
                yPosition = writeText(contentStream, "Titre : " + intervention.getTitre(), margin, yPosition);

                String dateCreation = intervention.getDateCreation() != null ?
                        intervention.getDateCreation().format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm")) : "Non définie";
                yPosition = writeText(contentStream, "Date de création : " + dateCreation, margin, yPosition);
                yPosition = writeText(contentStream, "Statut actuel : " + intervention.getStatut().name(), margin, yPosition);
                yPosition -= 15;

                // --- SECTION 2 : ACTEURS IMPLIQUÉS ---
                yPosition = writeSectionTitle(contentStream, "2. RESPONSABILITÉS", margin, yPosition);
                String technicien = intervention.getTechnicien() != null ?
                        intervention.getTechnicien().getNom() + " " + intervention.getTechnicien().getPrenom() : "Non assigné";
                String responsable = intervention.getResponsable() != null ?
                        intervention.getResponsable().getNom() + " " + intervention.getResponsable().getPrenom() : "Non assigné";

                yPosition = writeText(contentStream, "Technicien exécutant : " + technicien, margin, yPosition);
                yPosition = writeText(contentStream, "Responsable de la supervision : " + responsable, margin, yPosition);
                yPosition -= 15;

                // --- SECTION 3 : ORIGINE DE L'INTERVENTION ---
                yPosition = writeSectionTitle(contentStream, "3. CONTEXTE ET ORIGINE", margin, yPosition);
                if (intervention.getDemande() != null) {
                    yPosition = writeText(contentStream, "Type : Maintenance Corrective (Suite à une déclaration d'incident)", margin, yPosition);
                    String equipementNom = intervention.getDemande().getEquipement() != null ?
                            intervention.getDemande().getEquipement().getNom() : "Non spécifié";
                    yPosition = writeText(contentStream, "Équipement concerné : " + equipementNom, margin, yPosition);
                    yPosition = writeText(contentStream, "Symptômes déclarés : ", margin, yPosition);
                    yPosition = writeMultilineText(contentStream, intervention.getDemande().getDescription(), margin, yPosition, 85);
                } else {
                    yPosition = writeText(contentStream, "Type : Maintenance Préventive / Planifiée", margin, yPosition);
                    yPosition = writeText(contentStream, "Site d'intervention : " + (intervention.getSite() != null ? intervention.getSite() : "Non spécifié"), margin, yPosition);
                }
                yPosition -= 15;

                // --- SECTION 4 : BILAN TECHNIQUE (RAPPORT) ---
                yPosition = writeSectionTitle(contentStream, "4. COMPTE RENDU TECHNIQUE", margin, yPosition);
                if (rapport != null) {
                    yPosition = writeText(contentStream, "Diagnostic final : " + rapport.getResultat(), margin, yPosition);
                    yPosition = writeText(contentStream, "Temps de résolution : " + rapport.getDureeMinutes() + " minutes", margin, yPosition);

                    yPosition -= 10;
                    yPosition = writeText(contentStream, "Actions entreprises :", margin, yPosition);
                    yPosition = writeMultilineText(contentStream, rapport.getActionsRealisees(), margin, yPosition, 85);

                    yPosition -= 10;
                    yPosition = writeText(contentStream, "Matériel et pièces consommées :", margin, yPosition);
                    List<PieceRechange> pieces = rapport.getPiecesConsommees();
                    if (pieces != null && !pieces.isEmpty()) {
                        for (PieceRechange piece : pieces) {
                            yPosition = writeText(contentStream, "- Réf: " + piece.getReference() + " | " + piece.getNom(), margin + 15, yPosition);
                        }
                    } else {
                        yPosition = writeText(contentStream, "Aucun remplacement de pièce n'a été nécessaire.", margin + 15, yPosition);
                    }

                    yPosition -= 15;
                    String approbation = (Boolean.TRUE.equals(rapport.getEstApprouve())) ? "VALIDÉ" : "EN ATTENTE DE VALIDATION";
                    yPosition = writeText(contentStream, "Statut d'approbation hiérarchique : " + approbation, margin, yPosition);
                } else {
                    yPosition = writeText(contentStream, "Le rapport technique de clôture n'a pas encore été soumis pour ce dossier.", margin, yPosition);
                }
            }

            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            document.save(baos);
            return baos.toByteArray();
        }
    }

    // --- Méthodes utilitaires pour le formatage PDF ---

    private float writeSectionTitle(PDPageContentStream contentStream, String title, float x, float y) throws IOException {
        contentStream.beginText();
        contentStream.setFont(PDType1Font.HELVETICA_BOLD, 11);
        contentStream.newLineAtOffset(x, y);
        contentStream.showText(title);
        contentStream.endText();
        return y - 18;
    }

    private float writeText(PDPageContentStream contentStream, String text, float x, float y) throws IOException {
        if (text == null) text = "";
        contentStream.beginText();
        contentStream.setFont(PDType1Font.HELVETICA, 10);
        contentStream.newLineAtOffset(x, y);
        // Nettoyage des caractères problématiques pour PDFBox natif
        text = text.replace('\n', ' ').replace('\r', ' ');
        contentStream.showText(text);
        contentStream.endText();
        return y - 15;
    }

    private float writeMultilineText(PDPageContentStream contentStream, String text, float x, float y, int maxCharsPerLine) throws IOException {
        if (text == null || text.trim().isEmpty()) return y;
        text = text.replace('\n', ' ').replace('\r', ' ');
        String[] words = text.split(" ");

        contentStream.beginText();
        contentStream.setFont(PDType1Font.HELVETICA, 10);
        contentStream.newLineAtOffset(x, y);

        StringBuilder currentLine = new StringBuilder();
        for (String word : words) {
            if (currentLine.length() + word.length() > maxCharsPerLine) {
                contentStream.showText(currentLine.toString());
                contentStream.newLineAtOffset(0, -15);
                y -= 15;
                currentLine = new StringBuilder();
            }
            currentLine.append(word).append(" ");
        }
        contentStream.showText(currentLine.toString());
        contentStream.endText();

        return y - 15;
    }
}