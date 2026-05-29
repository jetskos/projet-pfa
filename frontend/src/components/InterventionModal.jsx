import React, { useState, useEffect } from 'react';
import api from '../services/api';

export default function InterventionModal({ mission, onClose, onSuccess }) {
    const [activeTab, setActiveTab] = useState('details');
    
    // Form state variables
    const [actionsRealisees, setActionsRealisees] = useState('');
    const [dureeMinutes, setDureeMinutes] = useState(60);
    const [resultat, setResultat] = useState('Opérationnel');
    const [piecesStock, setPiecesStock] = useState([]);
    const [pieceSelectionnee, setPieceSelectionnee] = useState('');
    
    // Application state
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isDownloading, setIsDownloading] = useState(false);

    const isClosed = mission.statutIntervention === 'TERMINE';

    useEffect(() => {
        const fetchPieces = async () => {
            try {
                const res = await api.get('/pieces'); 
                setPiecesStock(res.data);
            } catch (error) {
                console.error("Erreur lors de la recuperation du catalogue des pieces:", error);
            }
        };
        
        if (!isClosed) {
            fetchPieces();
        }
    }, [isClosed]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await api.post('/rapports/soumettre', {
                idIntervention: mission.idIntervention,
                resume: `Maintenance corrective - ${mission.titre}`,
                actionsRealisees: actionsRealisees,
                dureeMinutes: parseInt(dureeMinutes),
                resultat: resultat,
                observations: "",
                idsPiecesConsommees: pieceSelectionnee ? [parseInt(pieceSelectionnee)] : []
            });
            onSuccess(); 
        } catch (error) {
            console.error("Erreur lors de la soumission du rapport:", error);
            alert("Erreur systeme : Impossible de sauvegarder le document.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDownloadPDF = async () => {
        setIsDownloading(true);
        try {
            const response = await api.get(`/interventions/${mission.idIntervention}/pdf`, {
                responseType: 'blob' 
            });
            
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Rapport_INT_${mission.idIntervention}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link); 
        } catch (error) {
            console.error("Erreur lors du telechargement du PDF:", error);
            alert("Erreur systeme : Le document PDF n'a pas pu etre genere.");
        } finally {
            setIsDownloading(false);
        }
    };

    return (
        <div className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center" style={{ backgroundColor: 'rgba(15, 23, 42, 0.7)', zIndex: 1050, backdropFilter: 'blur(4px)' }}>
            <div className="card border-0 shadow-lg" style={{ width: '650px', borderRadius: '8px', overflow: 'hidden' }}>
                <div className="card-header bg-dark text-white border-0 px-4 py-3 d-flex justify-content-between align-items-center">
                    <h5 className="m-0 fw-medium" style={{ fontSize: '15px' }}>Dossier d'intervention INT-{mission.idIntervention}</h5>
                    <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
                </div>

                <div className="bg-light border-bottom px-4 pt-3">
                    <ul className="nav nav-tabs border-0" style={{ gap: '15px' }}>
                        <li className="nav-item">
                            <button 
                                className={`nav-link border-0 bg-transparent fw-medium pb-3 ${activeTab === 'details' ? 'text-primary border-bottom border-primary border-3' : 'text-muted'}`} 
                                onClick={() => setActiveTab('details')}
                            >
                                Details du dossier
                            </button>
                        </li>
                        <li className="nav-item">
                            <button 
                                className={`nav-link border-0 bg-transparent fw-medium pb-3 ${activeTab === 'cloture' ? 'text-primary border-bottom border-primary border-3' : 'text-muted'}`} 
                                onClick={() => setActiveTab('cloture')}
                            >
                                Cloture technique
                            </button>
                        </li>
                    </ul>
                </div>
                
                <div className="card-body p-4 bg-white" style={{ minHeight: '350px', maxHeight: '60vh', overflowY: 'auto' }}>
                    {activeTab === 'details' ? (
                        <div className="animate__animated animate__fadeIn">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <h6 className="fw-bold text-dark m-0 text-uppercase" style={{ fontSize: '11px', letterSpacing: '0.05em' }}>Informations de la demande</h6>
                                <button 
                                    onClick={handleDownloadPDF} 
                                    disabled={isDownloading}
                                    type="button" 
                                    className="btn btn-sm btn-outline-dark fw-medium px-3 border-1 d-flex align-items-center"
                                >
                                    {isDownloading ? (
                                        <><span className="spinner-border spinner-border-sm me-2"></span> Generation...</>
                                    ) : (
                                        "Exporter PDF"
                                    )}
                                </button>
                            </div>
                            <p className="mb-1 text-muted" style={{ fontSize: '13px' }}>Demandeur : <span className="fw-medium text-dark">{mission.nomDemandeur}</span></p>
                            <div className="bg-light p-3 border-1 rounded-1 mt-3">
                                <p className="text-dark m-0" style={{ fontSize: '13px', whiteSpace: 'pre-wrap' }}>
                                    {mission.descriptionDemande || "Aucune description fournie par le demandeur."}
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="animate__animated animate__fadeIn">
                            {isClosed ? (
                                <div className="alert alert-secondary text-center border-1 p-4 rounded-1 mt-3">
                                    <h5 className="fw-medium mb-2" style={{ fontSize: '15px' }}>Dossier cloture</h5>
                                    <p className="text-muted mb-0" style={{ fontSize: '13px' }}>
                                        Cette intervention a ete enregistree definitivement. Les modifications ulterieures ne sont pas autorisees.
                                    </p>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmit}>
                                    <div className="mb-3">
                                        <label className="form-label text-muted fw-bold" style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Actions realisees</label>
                                        <textarea className="form-control bg-light border-1" rows="3" value={actionsRealisees} onChange={e => setActionsRealisees(e.target.value)} required placeholder="Saisir le detail technique de l'intervention..."></textarea>
                                    </div>
                                    
                                    <div className="row mb-3 g-3">
                                        <div className="col-6">
                                            <label className="form-label text-muted fw-bold" style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Temps alloue (minutes)</label>
                                            <input type="number" className="form-control bg-light border-1" value={dureeMinutes} onChange={e => setDureeMinutes(e.target.value)} required min="1" />
                                        </div>
                                        <div className="col-6">
                                            <label className="form-label text-muted fw-bold" style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Diagnostic final</label>
                                            <select className="form-select bg-light border-1" value={resultat} onChange={e => setResultat(e.target.value)}>
                                                <option value="Opérationnel">Equipement operationnel</option>
                                                <option value="Non Réparé">Anomalie critique persistante</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="mb-4">
                                        <label className="form-label text-muted fw-bold" style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Pieces de rechange (Optionnel)</label>
                                        <select className="form-select bg-light border-1" value={pieceSelectionnee} onChange={e => setPieceSelectionnee(e.target.value)}>
                                            <option value="">-- Neant --</option>
                                            {piecesStock.map(p => <option key={p.idPiece} value={p.idPiece}>{p.reference} - {p.nom}</option>)}
                                        </select>
                                    </div>

                                    <button type="submit" className="btn btn-primary w-100 fw-medium" disabled={isSubmitting}>
                                        {isSubmitting ? 'Traitement en cours...' : 'Valider le rapport'}
                                    </button>
                                </form>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}