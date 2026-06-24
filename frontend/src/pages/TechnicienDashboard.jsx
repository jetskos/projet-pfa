import React, { useState, useEffect } from 'react';
import api from '../services/api';
import NavBar from '../components/NavBar';
import ToastAlert from '../components/ToastAlert';
import InterventionModal from '../components/InterventionModal';

/* ═══════════════════════════════════════════════════════════
   HELPER COMPONENTS (Thème Inline SaaS)
═══════════════════════════════════════════════════════════ */
function CountUp({ end, duration = 1000 }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (end === 0) { setVal(0); return; }
    let start = null;
    const step = ts => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      setVal(Math.floor(p * end));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [end, duration]);
  return <>{val}</>;
}

function StatusPill({ status }) {
  const s = (status || '').toUpperCase();
  let conf = { bg: '#F3F4F6', text: '#4B5563', label: s, dot: '#9CA3AF' };

  if (['A_FAIRE', 'PLANIFIE'].includes(s)) {
    conf = { bg: '#FEF3C7', text: '#D97706', label: 'À FAIRE', dot: '#F59E0B' };
  } else if (['EN_COURS', 'EN_ATTENTE'].includes(s)) {
    conf = { bg: '#DBEAFE', text: '#2563EB', label: 'EN COURS', dot: '#3B82F6' };
  } else if (['TERMINE', 'RESOLU'].includes(s)) {
    conf = { bg: '#D1FAE5', text: '#059669', label: 'TERMINÉ', dot: '#10B981' };
  }

  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '6px',
      padding: '4px 12px', borderRadius: '20px', background: conf.bg,
      fontSize: '12px', fontWeight: 700, color: conf.text, letterSpacing: '0.02em'
    }}>
      <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: conf.dot }}></span>
      {conf.label}
    </span>
  );
}

/* ═══════════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════════ */
export default function TechnicienDashboard() {
    const [missions, setMissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [missionSelectionnee, setMissionSelectionnee] = useState(null);
    const [toastMessage, setToastMessage] = useState('');
    
    const [recherche, setRecherche] = useState('');
    const [filterStatus, setFilterStatus] = useState('TOUTES');

    const userName = localStorage.getItem('user_name') || 'Technicien';
    const userRole = localStorage.getItem('user_role') || 'Support Technique';
    const userId = localStorage.getItem('user_id');

    const fetchMissions = async () => {
        try {
            const response = await api.get(`/interventions/mes-missions/${userId}`);
            const sortedMissions = response.data.sort((a, b) => {
                if (a.statutIntervention !== 'TERMINE' && b.statutIntervention === 'TERMINE') return -1;
                if (a.statutIntervention === 'TERMINE' && b.statutIntervention !== 'TERMINE') return 1;
                return new Date(b.datePlanifiee) - new Date(a.datePlanifiee);
            });
            setMissions(sortedMissions);
        } catch (error) {
            console.error("Erreur de récupération:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (userId) fetchMissions();
    }, [userId]);

    const handleModalSuccess = () => {
        setMissionSelectionnee(null);
        fetchMissions();
        setToastMessage("Le rapport a été validé et enregistré avec succès.");
        setTimeout(() => setToastMessage(''), 4000);
    };

    const filteredMissions = missions.filter(mission => {
        if (filterStatus === 'ACTIVES' && mission.statutIntervention === 'TERMINE') return false;
        if (filterStatus === 'TERMINEES' && mission.statutIntervention !== 'TERMINE') return false;

        const terme = recherche.toLowerCase();
        if (terme && 
            !(mission.titre || '').toLowerCase().includes(terme) &&
            !`int-${mission.idIntervention}`.includes(terme)) return false;

        return true;
    });

    const stats = {
        total: missions.length,
        actives: missions.filter(m => m.statutIntervention !== 'TERMINE').length,
        terminees: missions.filter(m => m.statutIntervention === 'TERMINE').length
    };

    return (
        <div style={{ backgroundColor: '#F8FAFC', minHeight: '100vh', fontFamily: "'Inter', sans-serif", color: '#0F172A', margin: 0, padding: 0 }}>
            
            <NavBar 
                utilisateur={userName} role={userRole} homeLink="/technicien"
                liens={[
                    { nom: "Accueil", path: "/technicien" },
                    { nom: "Mes Missions", path: "/technicien/missions" },
                    { nom: "Calendrier", path: "/technicien/calendrier" },
                    { nom: "Inventaire", path: "/technicien/inventaire" }
                ]}
            />

            <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '48px 48px' }}>
                <ToastAlert message={toastMessage} type="success" />

                {/* ── HEADER ── */}
                <div style={{ marginBottom: '40px' }}>
                    <h1 style={{ fontSize: '32px', fontWeight: 800, color: '#0F172A', margin: '0 0 8px 0', letterSpacing: '-0.02em' }}>
                        Mes missions assignées
                    </h1>
                    <p style={{ fontSize: '16px', color: '#64748B', margin: 0 }}>
                        Traitez vos interventions et rédigez vos rapports techniques.
                    </p>
                </div>

                {/* ── KPIs ── */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginBottom: '32px' }}>
                    {[
                        { label: 'Total assignées', value: stats.total, color: '#0F172A' },
                        { label: 'Missions Actives', value: stats.actives, color: '#D97706' },
                        { label: 'Missions Clôturées', value: stats.terminees, color: '#16A34A' }
                    ].map((stat, idx) => (
                        <div key={idx} style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                            <div style={{ fontSize: '13px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px' }}>
                                {stat.label}
                            </div>
                            <div style={{ fontSize: '40px', fontWeight: 800, color: stat.color, lineHeight: 1 }}>
                                <CountUp end={stat.value} />
                            </div>
                        </div>
                    ))}
                </div>

                {/* ── TOOLBAR ── */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', marginBottom: '24px' }}>
                    <div style={{ display: 'flex', backgroundColor: '#F1F5F9', padding: '4px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                        {[
                            { key: 'TOUTES', label: 'Toutes les missions' },
                            { key: 'ACTIVES', label: 'Missions Actives' },
                            { key: 'TERMINEES', label: 'Historique Terminé' }
                        ].map(tab => {
                            const isActive = filterStatus === tab.key;
                            return (
                                <button key={tab.key} onClick={() => setFilterStatus(tab.key)} style={{
                                    backgroundColor: isActive ? '#FFFFFF' : 'transparent', color: isActive ? '#0F172A' : '#64748B',
                                    border: 'none', padding: '8px 16px', borderRadius: '6px', fontSize: '13px', fontWeight: isActive ? 600 : 500,
                                    cursor: 'pointer', boxShadow: isActive ? '0 1px 3px rgba(0,0,0,0.1)' : 'none', transition: 'all 0.2s'
                                }}>
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>

                    <div style={{ position: 'relative', width: '320px' }}>
                        <svg style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="8" cy="8" r="6"/><path d="M12 12l4 4"/></svg>
                        <input 
                            type="text" placeholder="Rechercher par Référence ou Titre..." 
                            value={recherche} onChange={e => setRecherche(e.target.value)} 
                            style={{ width: '100%', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', padding: '10px 14px 10px 38px', borderRadius: '8px', fontSize: '14px', color: '#0F172A', outline: 'none', boxShadow: '0 1px 2px rgba(0,0,0,0.02)' }}
                        />
                    </div>
                </div>

                {/* ── TABLEAU ── */}
                <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.02)', overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                                <th style={{ padding: '16px 20px', fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Référence</th>
                                <th style={{ padding: '16px 20px', fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Sujet de l'intervention</th>
                                <th style={{ padding: '16px 20px', fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Planification</th>
                                <th style={{ padding: '16px 20px', fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>État</th>
                                <th style={{ padding: '16px 20px', fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase', textAlign: 'right' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={5} style={{ padding: '40px', textAlign: 'center', color: '#64748B' }}>Chargement...</td></tr>
                            ) : filteredMissions.length === 0 ? (
                                <tr>
                                    <td colSpan={5} style={{ padding: '60px 0', textAlign: 'center', color: '#94A3B8' }}>
                                        <div style={{ fontSize: '15px', fontWeight: 500 }}>Aucune mission trouvée.</div>
                                    </td>
                                </tr>
                            ) : (
                                filteredMissions.map((mission) => (
                                    <tr key={mission.idIntervention} style={{ borderBottom: '1px solid #F1F5F9' }}>
                                        <td style={{ padding: '18px 20px', fontSize: '13px', fontFamily: 'monospace', color: '#64748B', fontWeight: 600 }}>
                                            INT-{mission.idIntervention}
                                        </td>
                                        <td style={{ padding: '18px 20px', fontWeight: 600, color: '#0F172A' }}>
                                            {mission.titre}
                                        </td>
                                        <td style={{ padding: '18px 20px', fontSize: '14px', color: '#64748B' }}>
                                            {new Date(mission.datePlanifiee).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}
                                        </td>
                                        <td style={{ padding: '18px 20px' }}>
                                            <StatusPill status={mission.statutIntervention} />
                                        </td>
                                        <td style={{ padding: '18px 20px', textAlign: 'right' }}>
                                            {mission.statutIntervention !== 'TERMINE' ? (
                                                <button 
                                                    onClick={() => setMissionSelectionnee(mission)}
                                                    style={{ backgroundColor: '#0F172A', color: '#FFFFFF', border: 'none', padding: '8px 16px', borderRadius: '6px', fontSize: '13px', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                                                >
                                                    Traiter
                                                    <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                                                </button>
                                            ) : (
                                                <button 
                                                    onClick={() => setMissionSelectionnee(mission)}
                                                    style={{ backgroundColor: '#FFFFFF', color: '#0F172A', border: '1px solid #E2E8F0', padding: '8px 16px', borderRadius: '6px', fontSize: '13px', fontWeight: 600, cursor: 'pointer', boxShadow: '0 1px 2px rgba(0,0,0,0.02)' }}
                                                >
                                                    Consulter
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                
                {/* ── MODALE (Gérée par ton composant externe) ── */}
                {missionSelectionnee && (
                    <InterventionModal 
                        mission={missionSelectionnee} 
                        onClose={() => setMissionSelectionnee(null)} 
                        onSuccess={handleModalSuccess} 
                    />
                )}
            </div>
        </div>
    );
}