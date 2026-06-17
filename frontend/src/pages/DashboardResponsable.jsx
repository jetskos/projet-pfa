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

    // Modal & Dispatch States
    const [demandeSelectionnee, setDemandeSelectionnee] = useState(null);
    const [idTechnicien, setIdTechnicien] = useState('');
    const [techniciensRecommandes, setTechniciensRecommandes] = useState([]);
    const [loadingRecommandations, setLoadingRecommandations] = useState(false);
    
    // NOUVEAUX ÉTATS : Recherche tech & Agenda
    const [modeAssignation, setModeAssignation] = useState('SMART'); 
    const [rechercheTech, setRechercheTech] = useState('');
    const [agendas, setAgendas] = useState({}); // Stocke les plannings récupérés { id: [missions] }
    const [loadingAgenda, setLoadingAgenda] = useState(null); // ID du tech en cours de chargement
    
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

    const handleOpenModal = async (demande) => {
        setDemandeSelectionnee(demande);
        setModeAssignation('SMART');
        setRechercheTech('');
        setAgendas({});
        setLoadingRecommandations(true);
        setIdTechnicien(''); 
        
        const demain = new Date();
        demain.setDate(demain.getDate() + 1);
        demain.setHours(9, 0, 0, 0);
        setDatePlanifiee(demain.toISOString().slice(0, 16));

        try {
            const res = await api.get(`/interventions/recommandations/${demande.idDemande}`);
            setTechniciensRecommandes(res.data);
            
            if (res.data && res.data.length > 0) {
                setIdTechnicien(res.data[0].idTechnicien);
            }
        } catch (error) {
            console.error("Erreur recommandations:", error);
        } finally {
            setLoadingRecommandations(false);
        }
    };

    // Fonction pour charger l'agenda d'un technicien spécifique
    const toggleAgenda = async (idTech, e) => {
        e.stopPropagation(); // Évite de sélectionner le technicien si on veut juste voir l'agenda
        
        // Si l'agenda est déjà ouvert, on le ferme
        if (agendas[idTech]) {
            const newAgendas = { ...agendas };
            delete newAgendas[idTech];
            setAgendas(newAgendas);
            return;
        }

        setLoadingAgenda(idTech);
        try {
            const res = await api.get(`/interventions/mes-missions/${idTech}`);
            // Filtrer pour ne garder que les missions non terminées et les trier par date
            const missionsActives = res.data
                .filter(m => m.statutIntervention !== 'TERMINE')
                .sort((a, b) => new Date(a.datePlanifiee) - new Date(b.datePlanifiee));
            
            setAgendas(prev => ({ ...prev, [idTech]: missionsActives }));
        } catch (error) {
            console.error("Erreur récupération agenda:", error);
        } finally {
            setLoadingAgenda(null);
        }
    };

    const demandesFiltrees = demandes.filter((d) => {
        const terme = recherche.toLowerCase();
        return (`tkt-${d.idDemande}`.toLowerCase().includes(terme) || 
               (d.nomDemandeur || '').toLowerCase().includes(terme) || 
               (d.nomEquipement || '').toLowerCase().includes(terme));
    });

    // Filtrage interne de la modale
    const filterTechs = (liste) => {
        if (!rechercheTech) return liste;
        const terme = rechercheTech.toLowerCase();
        return liste.filter(t => 
            (t.nomComplet || t.nom || '').toLowerCase().includes(terme) || 
            (t.prenom || '').toLowerCase().includes(terme) ||
            (t.specialite || '').toLowerCase().includes(terme)
        );
    };

    const techRecommandesFiltres = filterTechs(techniciensRecommandes);
    const techManuelsFiltres = filterTechs(techniciens);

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
            setToastMessage(`Ordre de travail TKT-${demandeSelectionnee.idDemande} assigné avec succès.`);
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
    utilisateur={userName} role={userRole} homeLink="/responsable"
    liens={[
        { nom: "Accueil", path: "/responsable" },
        { nom: "Supervision", path: "/responsable/supervision" },
        { nom: "Parc Informatique", path: "/responsable/parc" },
        { nom: "Préventif", path: "/responsable/preventif" },
        { nom: "Rapports", path: "/responsable/rapports" }
    ]}
/>

            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
                <ToastAlert message={toastMessage} type="success" />

                <div style={{ marginBottom: '32px' }}>
                    <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#111827', margin: '0 0 8px 0' }}>Supervision Helpdesk</h1>
                    <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>Gestion centralisée des incidents, avec assistance algorithmique d'affectation.</p>
                </div>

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
                            type="text" placeholder="Rechercher un ticket..." value={recherche} onChange={(e) => setRecherche(e.target.value)}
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
                                            onClick={() => handleOpenModal(demande)}
                                            disabled={demande.statut !== 'NOUVEAU'}
                                            style={{ 
                                                background: demande.statut === 'NOUVEAU' ? '#2563eb' : '#f3f4f6', color: demande.statut === 'NOUVEAU' ? '#fff' : '#9ca3af',
                                                border: 'none', padding: '6px 16px', borderRadius: '6px', fontSize: '12px', fontWeight: 500, cursor: demande.statut === 'NOUVEAU' ? 'pointer' : 'not-allowed'
                                            }}
                                        >
                                            {demande.statut === 'NOUVEAU' ? 'Planifier' : 'Verrouillé'}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* MODAL HYBRIDE : SMART DISPATCH & ANNUAIRE MANUEL */}
            {demandeSelectionnee && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(17, 24, 39, 0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1050, backdropFilter: 'blur(4px)' }}>
                    <div style={{ background: '#fff', width: '650px', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)', display: 'flex', flexDirection: 'column', maxHeight: '90vh' }}>
                        
                        {/* HEADER MODAL */}
                        <div style={{ padding: '20px 24px', borderBottom: '1px solid #e5e7eb', background: '#111827', color: '#fff' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div>
                                    <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600 }}>TKT-{demandeSelectionnee.idDemande} : {demandeSelectionnee.nomEquipement}</h3>
                                    <div style={{ display: 'flex', gap: '16px', marginTop: '8px', fontSize: '12px', color: '#9ca3af' }}>
                                        <span>Créé le: {new Date(demandeSelectionnee.dateDemande).toLocaleDateString('fr-FR')}</span>
                                        <span>Demandeur: {demandeSelectionnee.nomDemandeur}</span>
                                    </div>
                                </div>
                                <button onClick={() => setDemandeSelectionnee(null)} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: '#9ca3af', padding: 0 }}>×</button>
                            </div>
                            <div style={{ marginTop: '16px', background: '#1f2937', padding: '12px', borderRadius: '6px', fontSize: '13px', color: '#d1d5db', borderLeft: '3px solid #3b82f6' }}>
                                "{demandeSelectionnee.description}"
                            </div>
                        </div>

                        <div style={{ padding: '24px', overflowY: 'auto' }}>
                            <form onSubmit={handleAssigner}>
                                
                                {/* TOGGLE MODE D'ASSIGNATION PRO (SVGs au lieu d'emojis) */}
                                <div style={{ display: 'flex', background: '#f3f4f6', borderRadius: '8px', padding: '4px', marginBottom: '16px' }}>
                                    <div 
                                        onClick={() => setModeAssignation('SMART')}
                                        style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '8px', borderRadius: '6px', fontSize: '13px', fontWeight: 600, cursor: 'pointer', background: modeAssignation === 'SMART' ? '#fff' : 'transparent', color: modeAssignation === 'SMART' ? '#2563eb' : '#6b7280', boxShadow: modeAssignation === 'SMART' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none', transition: 'all 0.2s' }}
                                    >
                                        <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>
                                        Smart Dispatch
                                    </div>
                                    <div 
                                        onClick={() => setModeAssignation('MANUEL')}
                                        style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '8px', borderRadius: '6px', fontSize: '13px', fontWeight: 600, cursor: 'pointer', background: modeAssignation === 'MANUEL' ? '#fff' : 'transparent', color: modeAssignation === 'MANUEL' ? '#111827' : '#6b7280', boxShadow: modeAssignation === 'MANUEL' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none', transition: 'all 0.2s' }}
                                    >
                                        <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                                        Annuaire Complet
                                    </div>
                                </div>

                                {/* BARRE DE RECHERCHE GLOBALE */}
                                <div style={{ position: 'relative', marginBottom: '16px' }}>
                                    <svg style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                                    <input 
                                        type="text" 
                                        placeholder="Filtrer par nom ou spécialité..." 
                                        value={rechercheTech}
                                        onChange={(e) => setRechercheTech(e.target.value)}
                                        style={{ width: '100%', padding: '10px 12px 10px 36px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '13px', outline: 'none' }}
                                    />
                                </div>
                                
                                {/* SECTION TECHNICIENS */}
                                <div style={{ marginBottom: '24px', minHeight: '220px', maxHeight: '300px', overflowY: 'auto', border: modeAssignation === 'MANUEL' ? '1px solid #e5e7eb' : 'none', borderRadius: '8px', padding: modeAssignation === 'MANUEL' ? '4px' : '0' }}>
                                    {modeAssignation === 'SMART' ? (
                                        loadingRecommandations ? (
                                            <div style={{ padding: '40px 20px', textAlign: 'center', color: '#6b7280', fontSize: '13px' }}>
                                                Analyse des profils et des disponibilités en cours...
                                            </div>
                                        ) : (
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                                {techRecommandesFiltres.length === 0 ? (
                                                    <div style={{ padding: '16px', textAlign: 'center', color: '#dc2626', fontSize: '13px', background: '#fef2f2', borderRadius: '8px' }}>
                                                        Aucun profil ne correspond à la recherche.
                                                    </div>
                                                ) : (
                                                    techRecommandesFiltres.map((tech) => (
                                                        <div key={tech.idTechnicien} style={{ border: idTechnicien === tech.idTechnicien ? '2px solid #2563eb' : '1px solid #e5e7eb', borderRadius: '8px', background: idTechnicien === tech.idTechnicien ? '#eff6ff' : '#fff', transition: 'all 0.2s ease', overflow: 'hidden' }}>
                                                            {/* Card Header */}
                                                            <div onClick={() => setIdTechnicien(tech.idTechnicien)} style={{ padding: '12px 16px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                                    <div style={{ width: '36px', height: '36px', background: idTechnicien === tech.idTechnicien ? '#bfdbfe' : '#f3f4f6', color: idTechnicien === tech.idTechnicien ? '#1d4ed8' : '#4b5563', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 600 }}>
                                                                        {tech.nomComplet.substring(0, 2).toUpperCase()}
                                                                    </div>
                                                                    <div>
                                                                        <div style={{ fontSize: '14px', fontWeight: 600, color: '#111827', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                                            {tech.nomComplet}
                                                                            {/* Bouton pour dérouler l'agenda */}
                                                                            <button type="button" onClick={(e) => toggleAgenda(tech.idTechnicien, e)} style={{ background: 'transparent', border: 'none', color: '#6b7280', fontSize: '11px', textDecoration: 'underline', cursor: 'pointer', padding: 0 }}>
                                                                                {agendas[tech.idTechnicien] ? 'Masquer agenda' : 'Voir agenda'}
                                                                            </button>
                                                                        </div>
                                                                        <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '2px' }}>
                                                                            {tech.specialite} • {tech.chargeTravailActuelle} ticket(s) en attente
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                                <div style={{ background: tech.scorePertinence >= 70 ? '#dcfce7' : (tech.scorePertinence >= 40 ? '#fef3c7' : '#fef2f2'), color: tech.scorePertinence >= 70 ? '#166534' : (tech.scorePertinence >= 40 ? '#92400e' : '#dc2626'), padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 700, border: `1px solid ${tech.scorePertinence >= 70 ? '#bbf7d0' : (tech.scorePertinence >= 40 ? '#fde68a' : '#fecaca')}` }}>
                                                                    Score: {tech.scorePertinence}%
                                                                </div>
                                                            </div>

                                                            {/* Zone déroulante de l'Agenda */}
                                                            {agendas[tech.idTechnicien] && (
                                                                <div style={{ background: '#f8fafc', padding: '12px 16px', borderTop: '1px solid #e5e7eb', fontSize: '12px' }}>
                                                                    <div style={{ fontWeight: 600, color: '#374151', marginBottom: '8px' }}>Interventions planifiées :</div>
                                                                    {agendas[tech.idTechnicien].length === 0 ? (
                                                                        <div style={{ color: '#059669', fontStyle: 'italic' }}>Aucune intervention prévue. Disponibilité totale.</div>
                                                                    ) : (
                                                                        <ul style={{ margin: 0, paddingLeft: '16px', color: '#4b5563' }}>
                                                                            {agendas[tech.idTechnicien].map(mission => (
                                                                                <li key={mission.idIntervention} style={{ marginBottom: '4px' }}>
                                                                                    <strong>{new Date(mission.datePlanifiee).toLocaleString('fr-FR', { weekday: 'short', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</strong> : {mission.titre}
                                                                                </li>
                                                                            ))}
                                                                        </ul>
                                                                    )}
                                                                </div>
                                                            )}
                                                            {loadingAgenda === tech.idTechnicien && (
                                                                <div style={{ background: '#f8fafc', padding: '12px 16px', borderTop: '1px solid #e5e7eb', fontSize: '12px', color: '#6b7280' }}>
                                                                    Récupération du planning...
                                                                </div>
                                                            )}
                                                        </div>
                                                    ))
                                                )}
                                            </div>
                                        )
                                    ) : (
                                        // MODE ANNUAIRE MANUEL
                                        <div>
                                            {techManuelsFiltres.length === 0 ? (
                                                <div style={{ padding: '16px', textAlign: 'center', color: '#dc2626', fontSize: '13px' }}>Aucun résultat trouvé.</div>
                                            ) : (
                                                techManuelsFiltres.map((tech) => (
                                                    <div key={tech.idUtilisateur} style={{ borderBottom: '1px solid #f3f4f6', background: idTechnicien === tech.idUtilisateur ? '#f3f4f6' : '#fff', borderLeft: idTechnicien === tech.idUtilisateur ? '3px solid #111827' : '3px solid transparent' }}>
                                                        <div onClick={() => setIdTechnicien(tech.idUtilisateur)} style={{ padding: '10px 12px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#9ca3af' }}></div>
                                                                <div>
                                                                    <div style={{ fontSize: '13px', fontWeight: 600, color: '#111827' }}>{tech.nom} {tech.prenom}</div>
                                                                    <div style={{ fontSize: '11px', color: '#6b7280' }}>{tech.specialite || 'Généraliste'}</div>
                                                                </div>
                                                            </div>
                                                            <button type="button" onClick={(e) => toggleAgenda(tech.idUtilisateur, e)} style={{ background: '#fff', border: '1px solid #d1d5db', borderRadius: '4px', color: '#374151', fontSize: '11px', padding: '4px 8px', cursor: 'pointer' }}>
                                                                Agenda
                                                            </button>
                                                        </div>
                                                        
                                                        {/* Zone déroulante de l'Agenda (Mode Manuel) */}
                                                        {agendas[tech.idUtilisateur] && (
                                                            <div style={{ background: '#f8fafc', padding: '8px 12px 8px 32px', fontSize: '11px', borderTop: '1px dashed #e5e7eb' }}>
                                                                {agendas[tech.idUtilisateur].length === 0 ? (
                                                                    <div style={{ color: '#059669' }}>Disponibilité totale.</div>
                                                                ) : (
                                                                    <ul style={{ margin: 0, paddingLeft: '16px', color: '#4b5563' }}>
                                                                        {agendas[tech.idUtilisateur].map(mission => (
                                                                            <li key={mission.idIntervention} style={{ marginBottom: '2px' }}>
                                                                                <strong>{new Date(mission.datePlanifiee).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</strong> : {mission.titre}
                                                                            </li>
                                                                        ))}
                                                                    </ul>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    )}
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>Date de l'intervention</label>
                                        <input type="datetime-local" style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', outline: 'none' }} value={datePlanifiee} onChange={(e) => setDatePlanifiee(e.target.value)} required />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>Niveau d'Urgence</label>
                                        <select style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', outline: 'none' }} value={priorite} onChange={(e) => setPriorite(e.target.value)}>
                                            <option value="BASSE">Basse (Maintenance simple)</option>
                                            <option value="NORMALE">Normale (Standard)</option>
                                            <option value="HAUTE">Haute (Blocage d'un service)</option>
                                        </select>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', borderTop: '1px solid #e5e7eb', paddingTop: '20px' }}>
                                    <button type="button" onClick={() => setDemandeSelectionnee(null)} style={{ padding: '10px 16px', border: '1px solid #d1d5db', background: '#fff', borderRadius: '6px', fontSize: '14px', fontWeight: 500, cursor: 'pointer', color: '#4b5563' }}>Annuler</button>
                                    <button type="submit" disabled={isSubmitting || !idTechnicien} style={{ padding: '10px 16px', border: 'none', background: '#111827', color: '#fff', borderRadius: '6px', fontSize: '14px', fontWeight: 500, cursor: idTechnicien ? 'pointer' : 'not-allowed', opacity: idTechnicien ? 1 : 0.7 }}>
                                        {isSubmitting ? 'Validation en cours...' : 'Assigner cet ordre de travail'}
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