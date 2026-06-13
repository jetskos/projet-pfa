import React, { useState, useEffect } from 'react';
import api from '../services/api';
import NavBar from '../components/NavBar';
import StatusBadge from '../components/StatusBadge';

export default function RapportsResponsable() {
    const [rapports, setRapports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [recherche, setRecherche] = useState('');
    const [filtreResultat, setFiltreResultat] = useState('');
    const [selectedRapport, setSelectedRapport] = useState(null);

    const userName = localStorage.getItem('user_name') || 'Responsable';
    const userRole = localStorage.getItem('user_role') || 'Supervision';

    const fetchRapports = async () => {
        try {
            setLoading(true);
            const response = await api.get('/rapports/tous');
            setRapports(response.data);
        } catch (error) {
            console.error("Erreur de récupération:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRapports();
    }, []);

    const rapportsFiltres = rapports.filter(rap => {
        const matchTexte = (rap.resume || '').toLowerCase().includes(recherche.toLowerCase()) || 
                           `rpt-${rap.idRapport}`.includes(recherche.toLowerCase());
        const matchStatut = filtreResultat === '' || rap.resultat === filtreResultat;
        return matchTexte && matchStatut;
    });

    const handleApprove = async (idRapport) => {
        try {
            await api.patch(`/rapports/${idRapport}/approuver`);
            setRapports(currentRapports => 
                currentRapports.map(rap => rap.idRapport === idRapport ? { ...rap, estApprouve: true } : rap)
            );
            setSelectedRapport(null);
        } catch (error) {
            console.error("Erreur d'approbation:", error);
        }
    };

    const handleDownloadPDF = async (idIntervention) => {
        try {
            const response = await api.get(`/interventions/${idIntervention}/pdf`, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Document_RPT_INT_${idIntervention}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
        } catch (error) {
            console.error("Erreur génération fichier:", error);
        }
    };

    return (
        <div style={{ minHeight: '100vh', background: '#fafafa', fontFamily: "'Inter', system-ui, sans-serif" }}>
            <NavBar 
                utilisateur={userName} role={userRole} homeLink="/responsable"
                liens={[
                    { nom: "Supervision", path: "/responsable" },
                    { nom: "Parc Informatique", path: "/responsable/parc" },
                    { nom: "Préventif", path: "/responsable/preventif" },
                    { nom: "Rapports", path: "/responsable/rapports" }
                ]}
            />

            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '32px' }}>
                    <div>
                        <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#111827', margin: '0 0 8px 0' }}>Audit des Rapports</h1>
                        <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>Validation hiérarchique et archives techniques.</p>
                    </div>
                    <div style={{ background: '#f3f4f6', color: '#4b5563', padding: '8px 16px', borderRadius: '6px', fontSize: '13px', fontWeight: 600 }}>
                        {rapportsFiltres.length} Enregistrement(s)
                    </div>
                </div>

                <div style={{ background: '#ffffff', borderRadius: '8px', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
                    <div style={{ padding: '16px 24px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#111827', margin: 0 }}>Registre documentaire</h2>
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <select style={{ padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '13px', outline: 'none' }} value={filtreResultat} onChange={(e) => setFiltreResultat(e.target.value)}>
                                <option value="">Tous les diagnostics</option>
                                <option value="Opérationnel">Opérationnel</option>
                                <option value="Non Réparé">Anomalie Critique</option>
                            </select>
                            <input type="text" placeholder="Recherche..." value={recherche} onChange={(e) => setRecherche(e.target.value)} style={{ padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '13px', width: '250px', outline: 'none' }} />
                        </div>
                    </div>
                    
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                                <th style={{ padding: '12px 24px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Référence</th>
                                <th style={{ padding: '12px 24px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Date</th>
                                <th style={{ padding: '12px 24px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Résumé</th>
                                <th style={{ padding: '12px 24px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Diagnostic</th>
                                <th style={{ padding: '12px 24px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Validation</th>
                                <th style={{ padding: '12px 24px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="6" style={{ padding: '32px', textAlign: 'center', color: '#6b7280', fontSize: '14px' }}>Chargement...</td></tr>
                            ) : rapportsFiltres.map(rap => (
                                <tr key={rap.idRapport} style={{ borderBottom: '1px solid #f3f4f6' }}>
                                    <td style={{ padding: '16px 24px', fontSize: '13px', fontWeight: 600, color: '#111827' }}>RPT-{rap.idRapport}</td>
                                    <td style={{ padding: '16px 24px', fontSize: '13px', color: '#6b7280' }}>
                                        {new Date(rap.dateRapport).toLocaleDateString('fr-FR')}
                                    </td>
                                    <td style={{ padding: '16px 24px', fontSize: '13px', color: '#374151', maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{rap.resume}</td>
                                    <td style={{ padding: '16px 24px' }}><StatusBadge status={rap.resultat} /></td>
                                    <td style={{ padding: '16px 24px' }}>
                                        <span style={{ background: rap.estApprouve ? '#eff6ff' : '#fffbeb', color: rap.estApprouve ? '#1d4ed8' : '#b45309', padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 600 }}>
                                            {rap.estApprouve ? 'APPROUVÉ' : 'EN ATTENTE'}
                                        </span>
                                    </td>
                                    <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                                        <button onClick={() => setSelectedRapport(rap)} style={{ background: '#f3f4f6', color: '#4b5563', border: '1px solid #e5e7eb', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 500, cursor: 'pointer', marginRight: '8px' }}>Inspection</button>
                                        <button onClick={() => handleDownloadPDF(rap.intervention?.idIntervention)} style={{ background: '#111827', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 500, cursor: 'pointer' }}>Exporter</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modale d'inspection */}
            {selectedRapport && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(17, 24, 39, 0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1050 }}>
                    <div style={{ background: '#fff', width: '600px', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}>
                        <div style={{ padding: '20px 24px', background: '#111827', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: '#fff' }}>Dossier RPT-{selectedRapport.idRapport}</h3>
                            <button onClick={() => setSelectedRapport(null)} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#9ca3af' }}>×</button>
                        </div>
                        <div style={{ padding: '24px' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                                <div>
                                    <p style={{ fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', marginBottom: '4px' }}>Intervention liée</p>
                                    <p style={{ fontSize: '14px', fontWeight: 500, color: '#111827', margin: 0 }}>INT-{selectedRapport.intervention?.idIntervention}</p>
                                </div>
                                <div>
                                    <p style={{ fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', marginBottom: '4px' }}>Temps d'exécution</p>
                                    <p style={{ fontSize: '14px', fontWeight: 500, color: '#111827', margin: 0 }}>{selectedRapport.dureeMinutes} minutes</p>
                                </div>
                            </div>
                            <div>
                                <p style={{ fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', marginBottom: '8px' }}>Relevé technique détaillé</p>
                                <div style={{ background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '16px', fontSize: '13px', color: '#374151', whiteSpace: 'pre-wrap', lineHeight: 1.5 }}>
                                    {selectedRapport.actionsRealisees}
                                </div>
                            </div>
                        </div>
                        <div style={{ padding: '16px 24px', borderTop: '1px solid #e5e7eb', background: '#fafafa', display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                            <button onClick={() => setSelectedRapport(null)} style={{ padding: '10px 16px', border: '1px solid #d1d5db', background: '#fff', borderRadius: '6px', fontSize: '13px', fontWeight: 500, cursor: 'pointer' }}>Fermer</button>
                            {!selectedRapport.estApprouve && (
                                <button onClick={() => handleApprove(selectedRapport.idRapport)} style={{ padding: '10px 16px', border: 'none', background: '#2563eb', color: '#fff', borderRadius: '6px', fontSize: '13px', fontWeight: 500, cursor: 'pointer' }}>
                                    Approuver ce rapport
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}