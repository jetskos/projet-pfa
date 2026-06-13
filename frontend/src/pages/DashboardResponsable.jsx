import React, { useState, useEffect } from 'react';
import api from '../services/api';
import NavBar from '../components/NavBar';
import StatusBadge from '../components/StatusBadge';
import ToastAlert from '../components/ToastAlert';

export default function DashboardResponsable() {
    const [demandes, setDemandes] = useState([]);
    const [techniciens, setTechniciens] = useState([]);
    const [loading, setLoading] = useState(true);
    const [recherche, setRecherche] = useState('');

    const [demandeSelectionnee, setDemandeSelectionnee] = useState(null);
    const [idTechnicien, setIdTechnicien] = useState('');
    const [datePlanifiee, setDatePlanifiee] = useState('');
    const [priorite, setPriorite] = useState('NORMALE');
    
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [toastMessage, setToastMessage] = useState('');

    const userName = localStorage.getItem('user_name') || 'Responsable';
    const userRole = localStorage.getItem('user_role') || 'Supervision';

    const fetchDonnees = async () => {
        try {
            const [resDemandes, resTechniciens] = await Promise.all([
                api.get('/demandes'),
                api.get('/utilisateurs/techniciens')
            ]);
            // Trier les demandes (les NOUVEAU en premier)
            const sortedDemandes = resDemandes.data.sort((a, b) => {
                if (a.statut === 'NOUVEAU' && b.statut !== 'NOUVEAU') return -1;
                if (a.statut !== 'NOUVEAU' && b.statut === 'NOUVEAU') return 1;
                return new Date(b.dateDemande) - new Date(a.dateDemande);
            });
            setDemandes(sortedDemandes);
            setTechniciens(resTechniciens.data);
        } catch (error) {
            console.error("Erreur de récupération:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDonnees();
    }, []);

    const demandesFiltrees = demandes.filter((d) => {
        const terme = recherche.toLowerCase();
        return (`tkt-${d.idDemande}`.toLowerCase().includes(terme) || 
               (d.nomDemandeur || '').toLowerCase().includes(terme) || 
               (d.nomEquipement || '').toLowerCase().includes(terme));
    });

    const handleAssigner = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        const userIdResponsable = localStorage.getItem('user_id');
        const dateAvecSecondes = datePlanifiee.length === 16 ? `${datePlanifiee}:00` : datePlanifiee;

        try {
            await api.post('/interventions/affecter', {
                idDemande: demandeSelectionnee.idDemande,
                idResponsable: parseInt(userIdResponsable), 
                idTechnicien: parseInt(idTechnicien),
                titre: `Intervention technique - ${demandeSelectionnee.nomEquipement}`,
                datePlanifiee: dateAvecSecondes,
                priorite: priorite
            });
            
            setDemandeSelectionnee(null);
            fetchDonnees();
            setToastMessage(`Ordre de travail TKT-${demandeSelectionnee.idDemande} assigné.`);
            setTimeout(() => setToastMessage(''), 4000);
        } catch (error) {
            console.error("Erreur d'assignation:", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const stats = {
        total: demandes.length,
        nouveau: demandes.filter(d => d.statut === 'NOUVEAU').length,
        enCours: demandes.filter(d => d.statut === 'EN_COURS').length
    };

    return (
        <div style={{ minHeight: '100vh', background: '#fafafa', fontFamily: "'Inter', system-ui, sans-serif" }}>
            <NavBar 
                utilisateur={userName} 
                role={userRole} 
                homeLink="/responsable"
                liens={[
                    { nom: "Supervision Helpdesk", path: "/responsable" },
                    { nom: "Parc Informatique", path: "/responsable/parc" },
                    { nom: "Maintenance Préventive", path: "/responsable/preventif" },
                    { nom: "Rapports", path: "/responsable/rapports" }
                ]}
            />

            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
                <ToastAlert message={toastMessage} type="success" />

                <div style={{ marginBottom: '32px' }}>
                    <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#111827', margin: '0 0 8px 0' }}>Supervision Helpdesk</h1>
                    <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>Gestion centralisée des incidents et dispatching des techniciens.</p>
                </div>

                {/* Cartes de statistiques */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '32px' }}>
                    <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '20px' }}>
                        <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '8px' }}>Total des tickets</div>
                        <div style={{ fontSize: '32px', fontWeight: 600, color: '#111827' }}>{stats.total}</div>
                    </div>
                    <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '20px' }}>
                        <div style={{ fontSize: '13px', color: '#dc2626', fontWeight: 500, marginBottom: '8px' }}>En attente d'assignation</div>
                        <div style={{ fontSize: '32px', fontWeight: 600, color: '#dc2626' }}>{stats.nouveau}</div>
                    </div>
                    <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '20px' }}>
                        <div style={{ fontSize: '13px', color: '#b45309', fontWeight: 500, marginBottom: '8px' }}>Interventions en cours</div>
                        <div style={{ fontSize: '32px', fontWeight: 600, color: '#b45309' }}>{stats.enCours}</div>
                    </div>
                </div>

                <div style={{ background: '#ffffff', borderRadius: '8px', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
                    <div style={{ padding: '16px 24px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#111827', margin: 0 }}>File d'attente des demandes</h2>
                        <input 
                            type="text" 
                            placeholder="Rechercher un ticket..." 
                            value={recherche}
                            onChange={(e) => setRecherche(e.target.value)}
                            style={{ padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '13px', width: '250px', outline: 'none' }}
                        />
                    </div>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                                <th style={{ padding: '12px 24px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Référence</th>
                                <th style={{ padding: '12px 24px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Demandeur</th>
                                <th style={{ padding: '12px 24px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Équipement & Description</th>
                                <th style={{ padding: '12px 24px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Statut</th>
                                <th style={{ padding: '12px 24px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', textAlign: 'right' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="5" style={{ padding: '32px', textAlign: 'center', color: '#6b7280', fontSize: '14px' }}>Chargement des données...</td></tr>
                            ) : demandesFiltrees.map((demande) => (
                                <tr key={demande.idDemande} style={{ borderBottom: '1px solid #f3f4f6' }}>
                                    <td style={{ padding: '16px 24px', fontSize: '13px', fontWeight: 600, color: '#111827' }}>TKT-{demande.idDemande}</td>
                                    <td style={{ padding: '16px 24px', fontSize: '13px', color: '#4b5563' }}>{demande.nomDemandeur}</td>
                                    <td style={{ padding: '16px 24px' }}>
                                        <div style={{ fontSize: '13px', fontWeight: 600, color: '#111827' }}>{demande.nomEquipement}</div>
                                        <div style={{ fontSize: '12px', color: '#6b7280', maxWidth: '280px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', mt: '4px' }}>{demande.description}</div>
                                    </td>
                                    <td style={{ padding: '16px 24px' }}><StatusBadge status={demande.statut} /></td>
                                    <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                                        <button 
                                            onClick={() => setDemandeSelectionnee(demande)}
                                            disabled={demande.statut !== 'NOUVEAU'}
                                            style={{ 
                                                background: demande.statut === 'NOUVEAU' ? '#111827' : '#f3f4f6', 
                                                color: demande.statut === 'NOUVEAU' ? '#fff' : '#9ca3af',
                                                border: 'none', padding: '6px 16px', borderRadius: '6px', fontSize: '12px', fontWeight: 500,
                                                cursor: demande.statut === 'NOUVEAU' ? 'pointer' : 'not-allowed'
                                            }}
                                        >
                                            {demande.statut === 'NOUVEAU' ? 'Assigner' : 'Verrouillé'}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modale d'assignation propre */}
            {demandeSelectionnee && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(17, 24, 39, 0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1050 }}>
                    <div style={{ background: '#fff', width: '480px', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}>
                        <div style={{ padding: '20px 24px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: '#111827' }}>Planifier l'intervention (TKT-{demandeSelectionnee.idDemande})</h3>
                            <button onClick={() => setDemandeSelectionnee(null)} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#6b7280' }}>×</button>
                        </div>
                        <div style={{ padding: '24px' }}>
                            <form onSubmit={handleAssigner}>
                                <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>Technicien assigné</label>
                                    <select style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', outline: 'none' }} value={idTechnicien} onChange={(e) => setIdTechnicien(e.target.value)} required>
                                        <option value="">Sélectionner une ressource...</option>
                                        {techniciens.map(tech => <option key={tech.idUtilisateur} value={tech.idUtilisateur}>{tech.nom} {tech.prenom}</option>)}
                                    </select>
                                </div>
                                <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>Date requise</label>
                                    <input type="datetime-local" style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', outline: 'none' }} value={datePlanifiee} onChange={(e) => setDatePlanifiee(e.target.value)} required />
                                </div>
                                <div style={{ marginBottom: '24px' }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>Niveau de priorité</label>
                                    <select style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', outline: 'none' }} value={priorite} onChange={(e) => setPriorite(e.target.value)}>
                                        <option value="BASSE">Basse</option>
                                        <option value="NORMALE">Normale</option>
                                        <option value="HAUTE">Haute</option>
                                    </select>
                                </div>
                                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                                    <button type="button" onClick={() => setDemandeSelectionnee(null)} style={{ padding: '10px 16px', border: '1px solid #d1d5db', background: '#fff', borderRadius: '6px', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}>Annuler</button>
                                    <button type="submit" disabled={isSubmitting} style={{ padding: '10px 16px', border: 'none', background: '#2563eb', color: '#fff', borderRadius: '6px', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}>
                                        {isSubmitting ? 'Validation...' : 'Confirmer la mission'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}