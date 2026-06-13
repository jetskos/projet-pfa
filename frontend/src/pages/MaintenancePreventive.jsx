import React, { useState, useEffect } from 'react';
import api from '../services/api';
import NavBar from '../components/NavBar';
import ToastAlert from '../components/ToastAlert';

export default function MaintenancePreventive() {
    const [alertes, setAlertes] = useState([]);
    const [equipements, setEquipements] = useState([]);
    const [loading, setLoading] = useState(true);

    const [formData, setFormData] = useState({ idEquipement: '', periodicite: 'MENSUELLE', typeDeControle: '', prochaineEcheance: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [toastMessage, setToastMessage] = useState('');

    const userName = localStorage.getItem('user_name') || 'Responsable';
    const userRole = localStorage.getItem('user_role') || 'Supervision';

    const fetchData = async () => {
        try {
            const [resAlertes, resEquipements] = await Promise.all([
                api.get('/maintenance-preventive/alertes'),
                api.get('/equipements/tous')
            ]);
            setAlertes(resAlertes.data);
            setEquipements(resEquipements.data);
        } catch (error) {
            console.error("Erreur de synchronisation:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handlePlanifier = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await api.post('/maintenance-preventive/planifier', {
                idEquipement: parseInt(formData.idEquipement),
                periodicite: formData.periodicite,
                prochaineEcheance: formData.prochaineEcheance,
                typeDeControle: formData.typeDeControle
            });
            setToastMessage("Calendrier d'entretien préventif validé.");
            setFormData({ idEquipement: '', periodicite: 'MENSUELLE', typeDeControle: '', prochaineEcheance: '' });
            fetchData();
            setTimeout(() => setToastMessage(''), 4000);
        } catch (error) {
            console.error("Erreur de planification:", error);
        } finally {
            setIsSubmitting(false);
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
                <ToastAlert message={toastMessage} type="success" />

                <div style={{ marginBottom: '32px' }}>
                    <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#111827', margin: '0 0 8px 0' }}>Maintenance Préventive</h1>
                    <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>Configuration des protocoles d'entretien et suivi des échéances.</p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px', alignItems: 'start' }}>
                    
                    {/* Colonne Formulaire */}
                    <div style={{ background: '#ffffff', borderRadius: '8px', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
                        <div style={{ padding: '16px 24px', borderBottom: '1px solid #e5e7eb' }}>
                            <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#111827', margin: 0 }}>Planifier un contrôle</h2>
                        </div>
                        <div style={{ padding: '24px' }}>
                            <form onSubmit={handlePlanifier}>
                                <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>Équipement cible</label>
                                    <select style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', outline: 'none' }} value={formData.idEquipement} onChange={e => setFormData({...formData, idEquipement: e.target.value})} required>
                                        <option value="">Sélectionner un actif...</option>
                                        {equipements.map(eq => (
                                            <option key={eq.idEquipement} value={eq.idEquipement}>{eq.nom} ({eq.reference})</option>
                                        ))}
                                    </select>
                                </div>
                                <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>Fréquence</label>
                                    <select style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', outline: 'none' }} value={formData.periodicite} onChange={e => setFormData({...formData, periodicite: e.target.value})}>
                                        <option value="HEBDOMADAIRE">Hebdomadaire</option>
                                        <option value="MENSUELLE">Mensuelle</option>
                                        <option value="TRIMESTRIELLE">Trimestrielle</option>
                                        <option value="ANNUELLE">Annuelle</option>
                                    </select>
                                </div>
                                <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>Date d'échéance initiale</label>
                                    <input type="date" style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', outline: 'none' }} value={formData.prochaineEcheance} onChange={e => setFormData({...formData, prochaineEcheance: e.target.value})} required />
                                </div>
                                <div style={{ marginBottom: '24px' }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>Protocole technique</label>
                                    <textarea style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', outline: 'none', resize: 'none' }} rows="3" value={formData.typeDeControle} onChange={e => setFormData({...formData, typeDeControle: e.target.value})} required></textarea>
                                </div>
                                <button type="submit" disabled={isSubmitting} style={{ width: '100%', padding: '12px 16px', border: 'none', background: '#111827', color: '#fff', borderRadius: '6px', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}>
                                    {isSubmitting ? 'Traitement...' : 'Enregistrer la directive'}
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Colonne Liste des échéances */}
                    <div style={{ background: '#ffffff', borderRadius: '8px', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
                        <div style={{ padding: '16px 24px', borderBottom: '1px solid #e5e7eb' }}>
                            <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#111827', margin: 0 }}>Suivi des échéances programmées</h2>
                        </div>
                        <div>
                            {loading ? (
                                <div style={{ padding: '32px', textAlign: 'center', color: '#6b7280', fontSize: '14px' }}>Analyse des registres...</div>
                            ) : alertes.length === 0 ? (
                                <div style={{ padding: '32px', textAlign: 'center', color: '#6b7280', fontSize: '14px' }}>Aucun cycle de maintenance imminent.</div>
                            ) : (
                                <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                                    {alertes.map(alerte => (
                                        <li key={alerte.idMaintenance} style={{ padding: '24px', borderBottom: '1px solid #f3f4f6', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                            <div>
                                                <div style={{ fontSize: '15px', fontWeight: 600, color: '#111827', marginBottom: '4px' }}>
                                                    {alerte.equipement?.nom} <span style={{ color: '#9ca3af', fontWeight: 400, marginLeft: '8px' }}>Réf: {alerte.equipement?.reference}</span>
                                                </div>
                                                <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '12px' }}>{alerte.typeDeControle}</div>
                                                <span style={{ background: '#f3f4f6', color: '#4b5563', padding: '4px 10px', borderRadius: '4px', fontSize: '11px', fontWeight: 600, letterSpacing: '0.05em' }}>
                                                    CYCLE : {alerte.periodicite}
                                                </span>
                                            </div>
                                            <div style={{ textAlign: 'right', borderLeft: '1px solid #e5e7eb', paddingLeft: '24px', marginLeft: '16px' }}>
                                                <div style={{ fontSize: '16px', fontWeight: 700, color: '#dc2626', marginBottom: '4px' }}>
                                                    {new Date(alerte.prochaineEcheance).toLocaleDateString('fr-FR')}
                                                </div>
                                                <div style={{ fontSize: '11px', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px' }}>Date limite</div>
                                                <button style={{ background: '#fff', color: '#374151', border: '1px solid #d1d5db', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 500, cursor: 'pointer' }}>
                                                    Générer O.T.
                                                </button>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}