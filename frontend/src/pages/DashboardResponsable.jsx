import React, { useState, useEffect } from 'react';
import api from '../services/api';
import NavBar from '../components/NavBar';

/* ═══════════════════════════════════════════════════════════
   HELPER COMPONENTS (Thème Responsable Unifié)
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
  let conf = { bg: '#F4F4F5', text: '#52525B', label: s, dot: '#A1A1AA' };

  if (['NOUVEAU', 'A_ASSIGNER'].includes(s)) {
    conf = { bg: '#FEF2F2', text: '#DC2626', label: 'NOUVEAU', dot: '#EF4444' };
  } else if (['EN_COURS', 'PLANIFIE', 'EN_ATTENTE'].includes(s)) {
    conf = { bg: '#FFFBEB', text: '#D97706', label: 'EN COURS', dot: '#F59E0B' };
  } else if (['TERMINE', 'RESOLU'].includes(s)) {
    conf = { bg: '#F0FDF4', text: '#16A34A', label: 'RÉSOLU', dot: '#22C55E' };
  }

  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '6px',
      padding: '4px 10px', borderRadius: '20px', background: conf.bg,
      fontSize: '11px', fontWeight: 600, color: conf.text, letterSpacing: '0.02em'
    }}>
      <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: conf.dot }}></span>
      {conf.label}
    </span>
  );
}

/* ═══════════════════════════════════════════════════════════
   MAIN COMPONENT - Version Responsable avec Design Complet
═══════════════════════════════════════════════════════════ */

export default function DashboardResponsable() {
  const [mesTickets, setMesTickets] = useState([]);
  const [techniciens, setTechniciens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState(null);
  
  // Filtres
  const [filterStatus, setFilterStatus] = useState('TOUS');
  const [filterDate, setFilterDate] = useState('TOUS');
  const [recherche, setRecherche] = useState('');

  // Modal & Dispatch States
  const [demandeSelectionnee, setDemandeSelectionnee] = useState(null);
  const [idTechnicien, setIdTechnicien] = useState('');
  const [techniciensRecommandes, setTechniciensRecommandes] = useState([]);
  const [loadingRecommandations, setLoadingRecommandations] = useState(false);
  const [modeAssignation, setModeAssignation] = useState('SMART'); 
  const [rechercheTech, setRechercheTech] = useState('');
  const [agendas, setAgendas] = useState({});
  const [loadingAgenda, setLoadingAgenda] = useState(null);
  const [datePlanifiee, setDatePlanifiee] = useState('');
  const [priorite, setPriorite] = useState('NORMALE');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const userName = localStorage.getItem('user_name') || 'Responsable';
  const userRole = localStorage.getItem('user_role') || 'Supervision';

  // ─── CHARGEMENT DES DONNÉES ───
  const fetchDonnees = async () => {
    try {
      const [resDemandes, resTechniciens] = await Promise.all([
        api.get('/demandes'),
        api.get('/utilisateurs/techniciens')
      ]);
      
      const sorted = resDemandes.data.sort((a, b) => {
        if (a.statut === 'NOUVEAU' && b.statut !== 'NOUVEAU') return -1;
        if (a.statut !== 'NOUVEAU' && b.statut === 'NOUVEAU') return 1;
        return new Date(b.dateDemande) - new Date(a.dateDemande);
      });
      setMesTickets(sorted);
      setTechniciens(resTechniciens.data);
    } catch (error) {
      console.error("Erreur récupération:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonnees();
  }, []);

  // ─── LOGIQUE DE FILTRAGE ───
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
        !(`tkt-${ticket.idDemande}`).includes(terme) &&
        !(ticket.nomEquipement || '').toLowerCase().includes(terme) &&
        !(ticket.description || '').toLowerCase().includes(terme) &&
        !(ticket.nomDemandeur || '').toLowerCase().includes(terme)) return false;

    return true;
  });

  // ─── STATISTIQUES ───
  const stats = {
    total: mesTickets.length,
    nouveau: mesTickets.filter(t => ['NOUVEAU', 'A_ASSIGNER'].includes(t.statut)).length,
    encours: mesTickets.filter(t => ['PLANIFIE', 'EN_COURS', 'EN_ATTENTE'].includes(t.statut)).length,
    ferme: mesTickets.filter(t => ['TERMINE', 'RESOLU'].includes(t.statut)).length
  };

  // ─── OUVERTURE MODALE ───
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

  // ─── AGENDA ───
  const toggleAgenda = async (idTech, e) => {
    e.stopPropagation();
    
    if (agendas[idTech]) {
      const newAgendas = { ...agendas };
      delete newAgendas[idTech];
      setAgendas(newAgendas);
      return;
    }

    setLoadingAgenda(idTech);
    try {
      const res = await api.get(`/interventions/mes-missions/${idTech}`);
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

  // ─── ASSIGNATION ───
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

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        
        .saas-root {
          min-height: 100vh;
          background: #FAFAFA;
          color: #09090B;
          font-family: 'Inter', system-ui, sans-serif;
        }

        /* ── Header ── */
        .page-header {
          padding: 48px 48px 32px;
          max-width: 1400px; margin: 0 auto;
        }
        .header-title { font-size: 32px; font-weight: 700; letter-spacing: -0.04em; color: #000; margin-bottom: 8px; }
        .header-subtitle { font-size: 15px; color: #71717A; }

        .content-container { max-width: 1400px; margin: 0 auto; padding: 0 48px 64px; }

        /* ── KPIs ── */
        .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; margin-bottom: 32px; }
        .kpi-card {
          background: #FFF; border: 1px solid #E4E4E7; border-radius: 12px;
          padding: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.02);
          display: flex; flex-direction: column; gap: 12px;
        }
        .kpi-label { font-size: 13px; font-weight: 500; color: #71717A; text-transform: uppercase; letter-spacing: 0.05em; }
        .kpi-value { font-size: 40px; font-weight: 700; color: #000; line-height: 1; letter-spacing: -0.02em; }
        
        /* ── Toolbar ── */
        .toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; gap: 20px; flex-wrap: wrap; }
        .toolbar-group { display: flex; gap: 16px; align-items: center; }
        
        .tabs-container {
          display: flex; background: #F4F4F5; padding: 4px; border-radius: 8px; border: 1px solid #E4E4E7;
        }
        .tab-btn {
          background: transparent; border: none; padding: 8px 16px; border-radius: 6px;
          color: #52525B; font-size: 13px; font-weight: 500; cursor: pointer; transition: 0.2s;
          display: flex; align-items: center; gap: 8px;
        }
        .tab-btn:hover:not(.active) { color: #000; }
        .tab-btn.active { background: #FFF; color: #000; box-shadow: 0 1px 3px rgba(0,0,0,0.1); font-weight: 600; }

        .search-box { position: relative; width: 320px; }
        .search-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: #A1A1AA; }
        .search-input {
          width: 100%; background: #FFF; border: 1px solid #E4E4E7; color: #000;
          padding: 10px 14px 10px 40px; border-radius: 8px; font-size: 14px; outline: none; transition: border-color 0.2s;
          box-shadow: 0 1px 2px rgba(0,0,0,0.02);
        }
        .search-input:focus { border-color: #000; box-shadow: 0 0 0 1px #000; }

        /* ── Table Container ── */
        .table-wrapper {
          background: #FFF; border: 1px solid #E4E4E7; border-radius: 12px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.02); overflow: hidden;
        }
        .data-table { width: 100%; border-collapse: collapse; text-align: left; }
        .data-table th {
          padding: 16px 20px; font-size: 12px; font-weight: 500; color: #71717A;
          border-bottom: 1px solid #E4E4E7; background: #FAFAFA; text-transform: uppercase; letter-spacing: 0.05em;
        }
        .data-table td { padding: 18px 20px; font-size: 14px; color: #18181B; border-bottom: 1px solid #F4F4F5; vertical-align: middle; }
        .data-table tbody tr { transition: background 0.15s; }
        .data-table tbody tr:hover { background: #FAFAFA; }
        .data-table tbody tr:last-child td { border-bottom: none; }
        
        .col-ref { font-family: ui-monospace, monospace; font-size: 13px; color: #4B5563; font-weight: 600; }
        .col-eq-title { font-weight: 600; color: #000; margin-bottom: 4px; }
        .col-eq-desc { font-size: 13px; color: #71717A; max-width: 380px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

        .btn-action {
          background: #FFF; color: #000; border: 1px solid #E4E4E7; padding: 6px 14px; border-radius: 6px;
          font-size: 12px; font-weight: 600; cursor: pointer; transition: 0.2s; box-shadow: 0 1px 2px rgba(0,0,0,0.02);
        }
        .btn-action:hover:not(:disabled) { background: #F4F4F5; border-color: #000; box-shadow: 0 0 0 1px #000; }
        .btn-action:disabled { opacity: 0.5; cursor: not-allowed; }

        /* ── Modal ── */
        .modal-overlay {
          position: fixed; inset: 0; background: rgba(0,0,0,0.4); backdrop-filter: blur(4px);
          z-index: 1050; display: flex; align-items: center; justify-content: center; padding: 24px; animation: fadeIn 0.2s ease;
        }
        .modal-box {
          background: #FFF; border-radius: 16px; width: 100%; max-width: 700px; max-height: 90vh;
          display: flex; flex-direction: column; box-shadow: 0 20px 40px -10px rgba(0,0,0,0.15); overflow: hidden;
        }
        
        .modal-header { padding: 24px 32px; border-bottom: 1px solid #E4E4E7; background: #000; color: #FFF; position: relative; }
        .btn-close { 
          position: absolute; top: 16px; right: 16px; 
          background: rgba(255,255,255,0.1); border: none; 
          width: 32px; height: 32px; border-radius: 50%; color: #FFF; 
          cursor: pointer; transition: 0.2s; display: flex; align-items: center; justify-content: center; font-size: 20px;
        }
        .btn-close:hover { background: rgba(255,255,255,0.2); }
        
        .modal-ref-tag {
          display: inline-block; padding: 4px 10px; background: #27272A; border-radius: 6px;
          font-family: ui-monospace, monospace; font-size: 12px; color: #A1A1AA; margin-bottom: 8px;
        }
        .modal-title { font-size: 18px; font-weight: 700; color: #FFF; margin-bottom: 4px; }
        .modal-subtitle { font-size: 13px; color: #A1A1AA; }
        .modal-desc {
          margin-top: 12px; background: #1A1A1A; padding: 12px 16px; border-radius: 8px;
          font-size: 13px; color: #D4D4D8; border-left: 3px solid #3B82F6;
        }

        .modal-body { padding: 24px 32px; overflow-y: auto; flex: 1; background: #FAFAFA; }

        /* Toggle buttons */
        .toggle-group {
          display: flex; background: #F4F4F5; border-radius: 8px; padding: 4px; margin-bottom: 16px;
        }
        .toggle-btn {
          flex: 1; display: flex; align-items: center; justify-content: center; gap: 8px;
          padding: 8px 16px; border-radius: 6px; font-size: 13px; font-weight: 600;
          cursor: pointer; border: none; background: transparent; color: #6B7280;
          transition: all 0.2s;
        }
        .toggle-btn.active {
          background: #FFF; color: #000; box-shadow: 0 1px 3px rgba(0,0,0,0.1);
        }

        .tech-list { margin-bottom: 16px; max-height: 280px; overflow-y: auto; }
        .tech-card {
          border: 1px solid #E4E4E7; border-radius: 8px; margin-bottom: 8px;
          transition: all 0.2s; overflow: hidden;
        }
        .tech-card.selected { border: 2px solid #000; background: #FFF; }
        .tech-card-header {
          padding: 12px 16px; cursor: pointer; display: flex; justify-content: space-between; align-items: center;
        }
        .tech-avatar {
          width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
          font-size: 12px; font-weight: 600; background: #F4F4F5; color: #52525B;
        }
        .tech-card.selected .tech-avatar { background: #000; color: #FFF; }
        .score-badge {
          padding: 4px 10px; border-radius: 20px; font-size: 12px; font-weight: 700;
        }
        .score-high { background: #DCFCE7; color: #166534; border: 1px solid #BBF7D0; }
        .score-medium { background: #FEF3C7; color: #92400E; border: 1px solid #FDE68A; }
        .score-low { background: #FEF2F2; color: #DC2626; border: 1px solid #FECACA; }

        .agenda-dropdown {
          background: #F8FAFC; padding: 12px 16px; border-top: 1px solid #E4E4E7; font-size: 12px;
        }
        .agenda-dropdown .empty { color: #059669; font-style: italic; }

        .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin: 16px 0; }
        .form-group label { display: block; font-size: 12px; font-weight: 600; color: #374151; margin-bottom: 4px; }
        .form-group input, .form-group select {
          width: 100%; padding: 10px 12px; border: 1px solid #D1D5DB; border-radius: 6px;
          font-size: 14px; outline: none; background: #FFF;
        }
        .form-group input:focus, .form-group select:focus { border-color: #000; box-shadow: 0 0 0 1px #000; }

        .modal-footer {
          padding: 20px 32px; border-top: 1px solid #E4E4E7; background: #FFF;
          display: flex; justify-content: flex-end; gap: 12px;
        }
        .btn-cancel { padding: 10px 20px; border: 1px solid #E4E4E7; background: #FFF; border-radius: 8px; font-size: 14px; font-weight: 500; cursor: pointer; color: #52525B; }
        .btn-cancel:hover { background: #F4F4F5; }
        .btn-confirm { padding: 10px 24px; border: none; background: #000; color: #FFF; border-radius: 8px; font-size: 14px; font-weight: 500; cursor: pointer; transition: 0.2s; }
        .btn-confirm:hover:not(:disabled) { background: #27272A; }
        .btn-confirm:disabled { opacity: 0.5; cursor: not-allowed; }

        .toast {
          position: fixed; top: 24px; right: 24px; background: #000; color: #FFF;
          padding: 16px 24px; border-radius: 12px; font-size: 14px; font-weight: 500;
          z-index: 1100; box-shadow: 0 10px 20px rgba(0,0,0,0.15); animation: fadeIn 0.3s ease;
          border-left: 4px solid #22C55E;
        }

        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
        
        .shimmer-row td { height: 70px; background: linear-gradient(90deg, #F4F4F5 25%, #E4E4E7 50%, #F4F4F5 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; }
        @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
      `}</style>

      <div className="saas-root">
        
        <NavBar 
          utilisateur={userName} 
          role={userRole} 
          homeLink="/responsable"
          liens={[
            { nom: 'Accueil', path: '/responsable' },
            { nom: 'Supervision', path: '/responsable/supervision' },
            { nom: 'Parc Informatique', path: '/responsable/parc' },
            { nom: 'Préventif', path: '/responsable/preventif' },
            { nom: 'Rapports', path: '/responsable/rapports' },
          ]}
        />

        {toastMessage && (
          <div className="toast">
            {toastMessage}
          </div>
        )}

        <div className="page-header">
          <h1 className="header-title">Supervision Helpdesk</h1>
          <p className="header-subtitle">Gestion centralisée des incidents, avec assistance algorithmique d'affectation.</p>
        </div>

        <div className="content-container">

          {/* ── KPIs ── */}
          <div className="kpi-grid">
            <div className="kpi-card">
              <span className="kpi-label">Total des Tickets</span>
              <span className="kpi-value"><CountUp end={stats.total} /></span>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">En attente d'assignation</span>
              <span className="kpi-value" style={{color: '#DC2626'}}><CountUp end={stats.nouveau} /></span>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">En Cours</span>
              <span className="kpi-value" style={{color: '#D97706'}}><CountUp end={stats.encours} /></span>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">Résolus</span>
              <span className="kpi-value" style={{color: '#16A34A'}}><CountUp end={stats.ferme} /></span>
            </div>
          </div>

          {/* ── Toolbar (Filtres et Recherche) ── */}
          <div className="toolbar">
            <div className="toolbar-group">
              <div className="tabs-container">
                {['TOUS', 'NOUVEAU', 'EN_COURS', 'TERMINE'].map(key => {
                  const label = key === 'NOUVEAU' ? 'Nouveaux' : key === 'EN_COURS' ? 'En Cours' : key === 'TERMINE' ? 'Terminés' : 'Tous';
                  return (
                    <button key={key} onClick={() => setFilterStatus(key)} className={`tab-btn ${filterStatus === key ? 'active' : ''}`}>
                      {label}
                    </button>
                  );
                })}
              </div>

              <div className="tabs-container">
                {['TOUS', 'WEEK', 'MONTH'].map(key => {
                  const label = key === 'WEEK' ? '7 Jours' : key === 'MONTH' ? '30 Jours' : 'Toujours';
                  return (
                    <button key={key} onClick={() => setFilterDate(key)} className={`tab-btn ${filterDate === key ? 'active' : ''}`}>
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
            
            <div className="search-box">
              <svg className="search-icon" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="8" cy="8" r="6"/><path d="M12 12l4 4"/></svg>
              <input 
                type="text" 
                placeholder="Rechercher (ex: TKT-12, Imprimante...)" 
                value={recherche} 
                onChange={e => setRecherche(e.target.value)} 
                className="search-input" 
              />
            </div>
          </div>

          {/* ── Tableau ── */}
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{width:'10%'}}>Référence</th>
                  <th style={{width:'12%'}}>Date Création</th>
                  <th style={{width:'18%'}}>Demandeur</th>
                  <th style={{width:'35%'}}>Détails de l'incident</th>
                  <th style={{width:'12%'}}>État</th>
                  <th style={{width:'13%', textAlign:'right'}}>Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  [1,2,3,4].map(i => <tr key={i} className="shimmer-row"><td/><td/><td/><td/><td/><td/></tr>)
                ) : filteredTickets.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '60px 0', color: '#A1A1AA' }}>
                      <svg width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1" style={{marginBottom:'12px'}}><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6M9 16h4"/></svg>
                      <div style={{fontSize:'15px', fontWeight:500, color:'#52525B'}}>
                        {mesTickets.length === 0 ? "Aucune demande enregistrée." : "Aucun ticket ne correspond à vos filtres."}
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredTickets.map((ticket) => (
                    <tr key={ticket.idDemande}>
                      <td className="col-ref">TKT-{ticket.idDemande}</td>
                      <td>{new Date(ticket.dateDemande).toLocaleDateString('fr-FR')}</td>
                      <td>{ticket.nomDemandeur}</td>
                      <td>
                        <div className="col-eq-title">{ticket.nomEquipement}</div>
                        <div className="col-eq-desc">{ticket.description}</div>
                      </td>
                      <td><StatusPill status={ticket.statut} /></td>
                      <td style={{textAlign:'right'}}>
                        <button 
                          className="btn-action" 
                          onClick={() => handleOpenModal(ticket)}
                          disabled={ticket.statut !== 'NOUVEAU'}
                        >
                          {ticket.statut === 'NOUVEAU' ? 'Planifier' : 'Verrouillé'}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* ══════════════════════ MODALE D'ASSIGNATION ══════════════════════ */}
        {demandeSelectionnee && (
          <div className="modal-overlay" onClick={() => setDemandeSelectionnee(null)}>
            <div className="modal-box" onClick={e => e.stopPropagation()}>
              
              <div className="modal-header">
                <button className="btn-close" onClick={() => setDemandeSelectionnee(null)}>×</button>
                <div className="modal-ref-tag">Ticket TKT-{demandeSelectionnee.idDemande}</div>
                <h3 className="modal-title">{demandeSelectionnee.nomEquipement}</h3>
                <div className="modal-subtitle">
                  Créé le {new Date(demandeSelectionnee.dateDemande).toLocaleDateString('fr-FR')} • Demandeur: {demandeSelectionnee.nomDemandeur}
                </div>
                <div className="modal-desc">"{demandeSelectionnee.description}"</div>
              </div>

              <div className="modal-body">
                <form onSubmit={handleAssigner}>
                  
                  {/* Toggle Mode */}
                  <div className="toggle-group">
                    <div 
                      onClick={() => setModeAssignation('SMART')}
                      className={`toggle-btn ${modeAssignation === 'SMART' ? 'active' : ''}`}
                    >
                      <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>
                      Smart Dispatch
                    </div>
                    <div 
                      onClick={() => setModeAssignation('MANUEL')}
                      className={`toggle-btn ${modeAssignation === 'MANUEL' ? 'active' : ''}`}
                    >
                      <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                      Annuaire Complet
                    </div>
                  </div>

                  {/* Recherche technicien */}
                  <div style={{ position: 'relative', marginBottom: '16px' }}>
                    <svg style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF' }} width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                    <input 
                      type="text" 
                      placeholder="Filtrer par nom ou spécialité..." 
                      value={rechercheTech}
                      onChange={(e) => setRechercheTech(e.target.value)}
                      style={{ width: '100%', padding: '10px 12px 10px 36px', border: '1px solid #D1D5DB', borderRadius: '6px', fontSize: '13px', outline: 'none' }}
                    />
                  </div>
                  
                  {/* Liste des techniciens */}
                  <div className="tech-list">
                    {modeAssignation === 'SMART' ? (
                      loadingRecommandations ? (
                        <div style={{ padding: '40px 20px', textAlign: 'center', color: '#6B7280', fontSize: '13px' }}>
                          Analyse des profils et des disponibilités en cours...
                        </div>
                      ) : (
                        techRecommandesFiltres.length === 0 ? (
                          <div style={{ padding: '16px', textAlign: 'center', color: '#DC2626', fontSize: '13px', background: '#FEF2F2', borderRadius: '8px' }}>
                            Aucun profil ne correspond à la recherche.
                          </div>
                        ) : (
                          techRecommandesFiltres.map((tech) => (
                            <div key={tech.idTechnicien} className={`tech-card ${idTechnicien === tech.idTechnicien ? 'selected' : ''}`}>
                              <div className="tech-card-header" onClick={() => setIdTechnicien(tech.idTechnicien)}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                  <div className="tech-avatar">{tech.nomComplet.substring(0, 2).toUpperCase()}</div>
                                  <div>
                                    <div style={{ fontSize: '14px', fontWeight: 600, color: '#111827', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                      {tech.nomComplet}
                                      <button 
                                        type="button" 
                                        onClick={(e) => toggleAgenda(tech.idTechnicien, e)}
                                        style={{ background: 'transparent', border: 'none', color: '#6B7280', fontSize: '11px', textDecoration: 'underline', cursor: 'pointer', padding: 0 }}
                                      >
                                        {agendas[tech.idTechnicien] ? 'Masquer agenda' : 'Voir agenda'}
                                      </button>
                                    </div>
                                    <div style={{ fontSize: '12px', color: '#6B7280' }}>
                                      {tech.specialite} • {tech.chargeTravailActuelle} ticket(s) en attente
                                    </div>
                                  </div>
                                </div>
                                <div className={`score-badge ${tech.scorePertinence >= 70 ? 'score-high' : (tech.scorePertinence >= 40 ? 'score-medium' : 'score-low')}`}>
                                  Score: {tech.scorePertinence}%
                                </div>
                              </div>

                              {agendas[tech.idTechnicien] && (
                                <div className="agenda-dropdown">
                                  <div style={{ fontWeight: 600, color: '#374151', marginBottom: '8px' }}>Interventions planifiées :</div>
                                  {agendas[tech.idTechnicien].length === 0 ? (
                                    <div className="empty">Aucune intervention prévue. Disponibilité totale.</div>
                                  ) : (
                                    <ul style={{ margin: 0, paddingLeft: '16px', color: '#4B5563' }}>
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
                                <div className="agenda-dropdown" style={{ color: '#6B7280' }}>
                                  Récupération du planning...
                                </div>
                              )}
                            </div>
                          ))
                        )
                      )
                    ) : (
                      // Mode Manuel
                      techManuelsFiltres.length === 0 ? (
                        <div style={{ padding: '16px', textAlign: 'center', color: '#DC2626', fontSize: '13px' }}>Aucun résultat trouvé.</div>
                      ) : (
                        techManuelsFiltres.map((tech) => (
                          <div key={tech.idUtilisateur} className={`tech-card ${idTechnicien === tech.idUtilisateur ? 'selected' : ''}`}>
                            <div className="tech-card-header" onClick={() => setIdTechnicien(tech.idUtilisateur)}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: idTechnicien === tech.idUtilisateur ? '#000' : '#9CA3AF' }}></div>
                                <div>
                                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#111827' }}>{tech.nom} {tech.prenom}</div>
                                  <div style={{ fontSize: '11px', color: '#6B7280' }}>{tech.specialite || 'Généraliste'}</div>
                                </div>
                              </div>
                              <button 
                                type="button" 
                                onClick={(e) => toggleAgenda(tech.idUtilisateur, e)}
                                style={{ background: '#FFF', border: '1px solid #D1D5DB', borderRadius: '4px', color: '#374151', fontSize: '11px', padding: '4px 10px', cursor: 'pointer' }}
                              >
                                Agenda
                              </button>
                            </div>

                            {agendas[tech.idUtilisateur] && (
                              <div className="agenda-dropdown">
                                {agendas[tech.idUtilisateur].length === 0 ? (
                                  <div className="empty">Aucune intervention prévue. Disponibilité totale.</div>
                                ) : (
                                  <ul style={{ margin: 0, paddingLeft: '16px', color: '#4B5563' }}>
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
                      )
                    )}
                  </div>

                  {/* Date et Priorité */}
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Date de l'intervention</label>
                      <input 
                        type="datetime-local" 
                        value={datePlanifiee} 
                        onChange={(e) => setDatePlanifiee(e.target.value)} 
                        required 
                      />
                    </div>
                    <div className="form-group">
                      <label>Niveau d'Urgence</label>
                      <select value={priorite} onChange={(e) => setPriorite(e.target.value)}>
                        <option value="BASSE">Basse (Maintenance simple)</option>
                        <option value="NORMALE">Normale (Standard)</option>
                        <option value="HAUTE">Haute (Blocage d'un service)</option>
                      </select>
                    </div>
                  </div>

                  <div className="modal-footer">
                    <button type="button" className="btn-cancel" onClick={() => setDemandeSelectionnee(null)}>
                      Annuler
                    </button>
                    <button type="submit" className="btn-confirm" disabled={isSubmitting || !idTechnicien}>
                      {isSubmitting ? 'Validation en cours...' : 'Assigner cet ordre de travail'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}