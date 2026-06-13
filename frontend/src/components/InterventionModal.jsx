import React, { useState, useEffect } from 'react';
import api from '../services/api';

export default function InterventionModal({ mission, onClose, onSuccess }) {
    const [activeTab, setActiveTab] = useState('details');
    const [actionsRealisees, setActionsRealisees] = useState('');
    const [dureeMinutes, setDureeMinutes] = useState(60);
    const [resultat, setResultat] = useState('Opérationnel');
    const [piecesStock, setPiecesStock] = useState([]);
    const [pieceSelectionnee, setPieceSelectionnee] = useState('');
    
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isDownloading, setIsDownloading] = useState(false);

    const isClosed = mission.statutIntervention === 'TERMINE';

    useEffect(() => {
        if (!isClosed) {
            api.get('/pieces').then(res => setPiecesStock(res.data)).catch(console.error);
        }
    }, [isClosed]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await api.post('/rapports/soumettre', {
                idIntervention: mission.idIntervention,
                resume: `Maintenance corrective - ${mission.titre}`,
                actionsRealisees,
                dureeMinutes: parseInt(dureeMinutes),
                resultat,
                observations: "",
                idsPiecesConsommees: pieceSelectionnee ? [parseInt(pieceSelectionnee)] : []
            });
            onSuccess(); 
        } catch (error) {
            console.error(error);
            alert("Erreur système lors de la soumission.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDownloadPDF = async () => {
        setIsDownloading(true);
        try {
            const response = await api.get(`/interventions/${mission.idIntervention}/pdf`, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Rapport_INT_${mission.idIntervention}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link); 
        } catch (error) {
            console.error(error);
            alert("Erreur lors de la génération du PDF.");
        } finally {
            setIsDownloading(false);
        }
    };

    const inputStyle = { width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '13px', outline: 'none', background: '#f9fafb' };
    const labelStyle = { display: 'block', fontSize: '11px', fontWeight: 600, color: '#4b5563', textTransform: 'uppercase', marginBottom: '6px' };

    return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(17, 24, 39, 0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1050 }}>
            <div style={{ background: '#fff', width: '600px', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}>
                
                {/* En-tête */}
                <div style={{ padding: '16px 24px', background: '#111827', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: '#fff' }}>Dossier d'intervention INT-{mission.idIntervention}</h3>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#9ca3af', fontSize: '20px', cursor: 'pointer' }}>×</button>
                </div>

                {/* Onglets */}
                <div style={{ display: 'flex', borderBottom: '1px solid #e5e7eb', background: '#fafafa', padding: '0 24px' }}>
                    <button onClick={() => setActiveTab('details')} style={{ padding: '16px 0', marginRight: '24px', border: 'none', background: 'none', fontSize: '13px', fontWeight: 600, cursor: 'pointer', color: activeTab === 'details' ? '#2563eb' : '#6b7280', borderBottom: activeTab === 'details' ? '2px solid #2563eb' : '2px solid transparent' }}>Détails de l'incident</button>
                    <button onClick={() => setActiveTab('cloture')} style={{ padding: '16px 0', border: 'none', background: 'none', fontSize: '13px', fontWeight: 600, cursor: 'pointer', color: activeTab === 'cloture' ? '#2563eb' : '#6b7280', borderBottom: activeTab === 'cloture' ? '2px solid #2563eb' : '2px solid transparent' }}>Clôture Technique</button>
                </div>

                {/* Contenu */}
                <div style={{ padding: '24px', maxHeight: '60vh', overflowY: 'auto' }}>
                    {activeTab === 'details' ? (
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                                <label style={labelStyle}>Informations de la demande</label>
                                <button onClick={handleDownloadPDF} disabled={isDownloading} style={{ background: '#fff', border: '1px solid #d1d5db', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 500, cursor: 'pointer', color: '#374151' }}>
                                    {isDownloading ? 'Génération...' : 'Exporter PDF'}
                                </button>
                            </div>
                            <p style={{ fontSize: '13px', color: '#374151', marginBottom: '12px' }}>Demandeur : <strong>{mission.nomDemandeur}</strong></p>
                            <div style={{ background: '#f9fafb', border: '1px solid #e5e7eb', padding: '16px', borderRadius: '8px' }}>
                                <p style={{ fontSize: '13px', color: '#4b5563', margin: 0, whiteSpace: 'pre-wrap', lineHeight: 1.5 }}>
                                    {mission.descriptionDemande || "Aucune description fournie par le demandeur."}
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div>
                            {isClosed ? (
                                <div style={{ background: '#f3f4f6', padding: '24px', borderRadius: '8px', textAlign: 'center' }}>
                                    <div style={{ fontSize: '14px', fontWeight: 600, color: '#374151', marginBottom: '4px' }}>Dossier clôturé</div>
                                    <div style={{ fontSize: '13px', color: '#6b7280' }}>Ce rapport a déjà été transmis et verrouillé.</div>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmit}>
                                    <div style={{ marginBottom: '16px' }}>
                                        <label style={labelStyle}>Actions réalisées</label>
                                        <textarea style={{...inputStyle, minHeight: '80px', resize: 'none'}} value={actionsRealisees} onChange={e => setActionsRealisees(e.target.value)} required placeholder="Saisir le détail technique de l'intervention..."></textarea>
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                                        <div>
                                            <label style={labelStyle}>Temps alloué (minutes)</label>
                                            <input type="number" style={inputStyle} value={dureeMinutes} onChange={e => setDureeMinutes(e.target.value)} required min="1" />
                                        </div>
                                        <div>
                                            <label style={labelStyle}>Diagnostic final</label>
                                            <select style={inputStyle} value={resultat} onChange={e => setResultat(e.target.value)}>
                                                <option value="Opérationnel">Équipement opérationnel</option>
                                                <option value="Non Réparé">Anomalie critique</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div style={{ marginBottom: '24px' }}>
                                        <label style={labelStyle}>Pièce de rechange consommée (Optionnel)</label>
                                        <select style={inputStyle} value={pieceSelectionnee} onChange={e => setPieceSelectionnee(e.target.value)}>
                                            <option value="">-- Néant --</option>
                                            {piecesStock.map(p => <option key={p.idPiece} value={p.idPiece}>{p.reference} - {p.nom}</option>)}
                                        </select>
                                    </div>
                                    <button type="submit" disabled={isSubmitting} style={{ width: '100%', padding: '12px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}>
                                        {isSubmitting ? 'Traitement...' : 'Soumettre le rapport'}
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