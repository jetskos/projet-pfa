import React, { useState, useEffect } from 'react';
import api from '../services/api';
import NavBar from '../components/NavBar';

/* ═══════════════════════════════════════════════════════════
   HELPER COMPONENTS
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

  if (['NOUVEAU', 'A_ASSIGNER'].includes(s)) {
    conf = { bg: '#FEE2E2', text: '#DC2626', label: 'NOUVEAU', dot: '#EF4444' };
  } else if (['EN_COURS', 'PLANIFIE', 'EN_ATTENTE'].includes(s)) {
    conf = { bg: '#FEF3C7', text: '#D97706', label: 'EN COURS', dot: '#F59E0B' };
  } else if (['TERMINE', 'RESOLU'].includes(s)) {
    conf = { bg: '#D1FAE5', text: '#059669', label: 'RÉSOLU', dot: '#10B981' };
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

export default function SuiviDemandeur() {
  const [mesTickets, setMesTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState(null);
  
  const [filterStatus, setFilterStatus] = useState('TOUS');
  const [filterDate, setFilterDate] = useState('TOUS');
  const [recherche, setRecherche] = useState('');

  const userName = localStorage.getItem('user_name') || 'Employé';
  const userRole = localStorage.getItem('user_role') || 'Demandeur';

  useEffect(() => {
    const fetchMonHistorique = async () => {
      try {
        const userId = localStorage.getItem('user_id');
        const response = await api.get(`/demandes/utilisateur/${userId}`);
        const sorted = response.data.sort((a, b) => new Date(b.dateDemande) - new Date(a.dateDemande));
        setMesTickets(sorted);
      } catch (error) {
        console.error("Erreur historique:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMonHistorique();
  }, []);

  const filteredTickets = mesTickets.filter((ticket) => {
    if (filterStatus === 'NOUVEAU' && !['NOUVEAU', 'A_ASSIGNER'].includes(ticket.statut)) return false;
    if (filterStatus === 'EN_COURS' && !['PLANIFIE', 'EN_COURS', 'EN_ATTENTE'].includes(ticket.statut)) return false;
    if (filterStatus === 'TERMINE' && !['TERMINE', 'RESOLU'].includes(ticket.statut)) return false;

    const ticketDate = new Date(ticket.dateDemande);
    const today = new Date();
    const sevenDaysAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

    if (filterDate === 'WEEK' && ticketDate < sevenDaysAgo) return false;
    if (filterDate === 'MONTH' && ticketDate < thirtyDaysAgo) return false;

    const terme = recherche.toLowerCase();
    if (terme && 
        !(ticket.nomEquipement || '').toLowerCase().includes(terme) &&
        !(ticket.description || '').toLowerCase().includes(terme) &&
        !`tkt-${ticket.idDemande}`.includes(terme)) return false;

    return true;
  });

  const stats = {
    total: mesTickets.length,
    nouveau: mesTickets.filter(t => ['NOUVEAU', 'A_ASSIGNER'].includes(t.statut)).length,
    encours: mesTickets.filter(t => ['PLANIFIE', 'EN_COURS', 'EN_ATTENTE'].includes(t.statut)).length,
    ferme: mesTickets.filter(t => ['TERMINE', 'RESOLU'].includes(t.statut)).length
  };

  return (
    <div style={{ backgroundColor: '#F8FAFC', minHeight: '100vh', fontFamily: "'Inter', sans-serif", color: '#0F172A', margin: 0, padding: 0 }}>
      
      <NavBar 
          utilisateur={userName} 
          role={userRole} 
          homeLink="/demandeur"
          liens={[
              { nom: "Accueil", path: "/demandeur" },
              { nom: "Nouveau Ticket", path: "/demandeur/nouveau" },
              { nom: "Mes Réclamations", path: "/demandeur/suivi" }
          ]}
      />

      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '48px 48px' }}>
        
        {/* ── HEADER ── */}
        <div style={{ marginBottom: '40px' }}>
          <h1 style={{ fontSize: '32px', fontWeight: 800, color: '#0F172A', margin: '0 0 8px 0', letterSpacing: '-0.02em' }}>
            Mes Réclamations
          </h1>
          <p style={{ fontSize: '16px', color: '#64748B', margin: 0 }}>
            Suivez l'état d'avancement de vos demandes d'intervention techniques.
          </p>
        </div>

        {/* ── KPIs (Cartes Blanches) ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px', marginBottom: '32px' }}>
          {[
            { label: 'Total des Tickets', value: stats.total, color: '#0F172A' },
            { label: 'Nouveaux', value: stats.nouveau, color: '#DC2626' },
            { label: 'En Cours', value: stats.encours, color: '#D97706' },
            { label: 'Résolus', value: stats.ferme, color: '#16A34A' }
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

        {/* ── TOOLBAR (Recherche et Filtres) ── */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', marginBottom: '24px' }}>
          
          {/* Filtres */}
          <div style={{ display: 'flex', gap: '16px' }}>
            <div style={{ display: 'flex', backgroundColor: '#F1F5F9', padding: '4px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
              {['TOUS', 'NOUVEAU', 'EN_COURS', 'TERMINE'].map(key => {
                const label = key === 'NOUVEAU' ? 'Nouveaux' : key === 'EN_COURS' ? 'En Cours' : key === 'TERMINE' ? 'Terminés' : 'Tous';
                const isActive = filterStatus === key;
                return (
                  <button key={key} onClick={() => setFilterStatus(key)} style={{
                    backgroundColor: isActive ? '#FFFFFF' : 'transparent', color: isActive ? '#0F172A' : '#64748B',
                    border: 'none', padding: '8px 16px', borderRadius: '6px', fontSize: '13px', fontWeight: isActive ? 600 : 500,
                    cursor: 'pointer', boxShadow: isActive ? '0 1px 3px rgba(0,0,0,0.1)' : 'none', transition: 'all 0.2s'
                  }}>
                    {label}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', backgroundColor: '#F1F5F9', padding: '4px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
              {['TOUS', 'WEEK', 'MONTH'].map(key => {
                const label = key === 'WEEK' ? '7 Jours' : key === 'MONTH' ? '30 Jours' : 'Toujours';
                const isActive = filterDate === key;
                return (
                  <button key={key} onClick={() => setFilterDate(key)} style={{
                    backgroundColor: isActive ? '#FFFFFF' : 'transparent', color: isActive ? '#0F172A' : '#64748B',
                    border: 'none', padding: '8px 16px', borderRadius: '6px', fontSize: '13px', fontWeight: isActive ? 600 : 500,
                    cursor: 'pointer', boxShadow: isActive ? '0 1px 3px rgba(0,0,0,0.1)' : 'none', transition: 'all 0.2s'
                  }}>
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Recherche */}
          <div style={{ position: 'relative', width: '320px' }}>
            <svg style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="8" cy="8" r="6"/><path d="M12 12l4 4"/></svg>
            <input 
              type="text" placeholder="Rechercher..." value={recherche} onChange={e => setRecherche(e.target.value)}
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
                <th style={{ padding: '16px 20px', fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Date</th>
                <th style={{ padding: '16px 20px', fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>Détails de l'incident</th>
                <th style={{ padding: '16px 20px', fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' }}>État</th>
                <th style={{ padding: '16px 20px', fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase', textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} style={{ padding: '40px', textAlign: 'center', color: '#64748B' }}>Chargement...</td></tr>
              ) : filteredTickets.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ padding: '60px 0', textAlign: 'center', color: '#94A3B8' }}>
                    <div style={{ fontSize: '15px', fontWeight: 500 }}>Aucun ticket trouvé.</div>
                  </td>
                </tr>
              ) : (
                filteredTickets.map((ticket) => (
                  <tr key={ticket.idDemande} style={{ borderBottom: '1px solid #F1F5F9' }}>
                    <td style={{ padding: '18px 20px', fontSize: '13px', fontFamily: 'monospace', color: '#64748B', fontWeight: 600 }}>
                      TKT-{ticket.idDemande}
                    </td>
                    <td style={{ padding: '18px 20px', fontSize: '14px', color: '#0F172A' }}>
                      {new Date(ticket.dateDemande).toLocaleDateString('fr-FR')}
                    </td>
                    <td style={{ padding: '18px 20px' }}>
                      <div style={{ fontWeight: 600, color: '#0F172A', marginBottom: '4px' }}>{ticket.nomEquipement}</div>
                      <div style={{ fontSize: '13px', color: '#64748B', maxWidth: '380px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{ticket.description}</div>
                    </td>
                    <td style={{ padding: '18px 20px' }}>
                      <StatusPill status={ticket.statut} />
                    </td>
                    <td style={{ padding: '18px 20px', textAlign: 'right' }}>
                      <button 
                        onClick={() => setSelectedTicket(ticket)}
                        style={{ backgroundColor: '#FFFFFF', color: '#0F172A', border: '1px solid #E2E8F0', padding: '6px 14px', borderRadius: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer', boxShadow: '0 1px 2px rgba(0,0,0,0.02)' }}
                      >
                        Consulter
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>

      {/* ── MODALE DES DÉTAILS ── */}
      {selectedTicket && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(4px)', zIndex: 1050, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }} onClick={() => setSelectedTicket(null)}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', width: '100%', maxWidth: '600px', maxHeight: '90vh', display: 'flex', flexDirection: 'column', boxShadow: '0 20px 40px -10px rgba(0,0,0,0.15)' }} onClick={e => e.stopPropagation()}>
            
            <div style={{ padding: '32px 32px 24px', borderBottom: '1px solid #E2E8F0', position: 'relative' }}>
              <button onClick={() => setSelectedTicket(null)} style={{ position: 'absolute', top: '24px', right: '24px', backgroundColor: '#F1F5F9', border: 'none', width: '32px', height: '32px', borderRadius: '50%', color: '#475569', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
              <span style={{ display: 'inline-block', padding: '4px 8px', backgroundColor: '#F1F5F9', borderRadius: '6px', fontFamily: 'monospace', fontSize: '12px', color: '#475569', marginBottom: '12px' }}>TKT-{selectedTicket.idDemande}</span>
              <h3 style={{ fontSize: '20px', fontWeight: 700, color: '#0F172A', margin: 0 }}>{selectedTicket.nomEquipement}</h3>
            </div>

            <div style={{ padding: '32px', overflowY: 'auto', flex: 1, backgroundColor: '#FAFAFA', display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div>
                <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>Date de signalement</div>
                <div style={{ fontSize: '14px', color: '#0F172A', fontWeight: 500 }}>{new Date(selectedTicket.dateDemande).toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</div>
              </div>

              <div>
                <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>État de traitement</div>
                <StatusPill status={selectedTicket.statut} />
              </div>

              <div>
                <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>Description de l'anomalie</div>
                <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', padding: '16px', borderRadius: '8px', fontSize: '14px', color: '#475569', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                  {selectedTicket.description}
                </div>
              </div>
            </div>

            <div style={{ padding: '24px 32px', borderTop: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={() => setSelectedTicket(null)} style={{ backgroundColor: '#0F172A', color: '#FFFFFF', border: 'none', padding: '10px 24px', borderRadius: '8px', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}>Fermer</button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}