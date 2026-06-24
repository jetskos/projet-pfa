import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import 'moment/locale/fr';

import api from '../services/api';
import NavBar from '../components/NavBar';

// Configuration de la langue française
moment.locale('fr');
const localizer = momentLocalizer(moment);

/* ═══════════════════════════════════════════════════════════
   HELPER COMPONENT (Style Unifié)
═══════════════════════════════════════════════════════════ */
function StatusPill({ status }) {
    const s = (status || '').toUpperCase();
    let conf = { bg: '#F3F4F6', text: '#4B5563', label: s, dot: '#9CA3AF' };
  
    if (['A_FAIRE', 'PLANIFIE'].includes(s)) {
      conf = { bg: '#FEF3C7', text: '#D97706', label: 'À FAIRE', dot: '#F59E0B' };
    } else if (['EN_COURS'].includes(s)) {
      conf = { bg: '#DBEAFE', text: '#2563EB', label: 'EN COURS', dot: '#3B82F6' };
    } else if (['TERMINE'].includes(s)) {
      conf = { bg: '#D1FAE5', text: '#059669', label: 'TERMINÉ', dot: '#10B981' };
    }
  
    return (
      <span style={{
        display: 'inline-flex', alignItems: 'center', gap: '6px',
        padding: '6px 12px', borderRadius: '20px', background: conf.bg,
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
export default function TechnicienCalendrier() {
    const navigate = useNavigate();
    
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    
    const [dateCourante, setDateCourante] = useState(new Date());
    const [vueCourante, setVueCourante] = useState('month');
    const [selectedEvent, setSelectedEvent] = useState(null);

    const userName = localStorage.getItem('user_name') || 'Technicien';
    const userRole = localStorage.getItem('user_role') || 'Support Technique';

    useEffect(() => {
        const fetchMissions = async () => {
            try {
                const userId = localStorage.getItem('user_id');
                const response = await api.get(`/interventions/mes-missions/${userId}`);
                
                const formattedEvents = response.data.map(mission => ({
                    id: mission.idIntervention,
                    title: `${mission.titre}`,
                    start: new Date(mission.datePlanifiee),
                    // On estime une durée de 2 heures par défaut pour l'affichage visuel
                    end: moment(mission.datePlanifiee).add(2, 'hours').toDate(),
                    resource: mission
                }));
                setEvents(formattedEvents);
            } catch (error) {
                console.error("Erreur chargement agenda:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchMissions();
    }, []);

    // ─── STYLISATION DES BLOCS DU CALENDRIER ───
    const eventStyleGetter = (event) => {
        let backgroundColor = '#64748B'; // Gris neutre (Par défaut)
        
        if (event.resource.statutIntervention === 'TERMINE') {
            backgroundColor = '#10B981'; // Vert (Terminé)
        } else if (event.resource.statutIntervention === 'EN_COURS') {
            backgroundColor = '#3B82F6'; // Bleu (En cours)
        } else if (event.resource.statutIntervention === 'A_FAIRE') {
            backgroundColor = '#F59E0B'; // Orange (À faire)
        }

        return {
            style: {
                backgroundColor,
                borderRadius: '6px',
                opacity: 0.95,
                color: '#FFFFFF',
                border: 'none',
                display: 'block',
                fontSize: '11px',
                fontWeight: 600,
                padding: '4px 8px',
                boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                textOverflow: 'ellipsis',
                overflow: 'hidden',
                whiteSpace: 'nowrap'
            }
        };
    };

    return (
        <div style={{ minHeight: '100vh', background: '#FAFAFA', fontFamily: "'Inter', system-ui, sans-serif" }}>
            
            {/* ─── SURCHARGE CSS REACT-BIG-CALENDAR (Thème SaaS) ─── */}
            <style>{`
                .rbc-calendar { font-family: 'Inter', sans-serif; border: none; }
                
                /* Conteneur principal du mois/semaine */
                .rbc-month-view, .rbc-time-view, .rbc-agenda-view { 
                    border: 1px solid #E2E8F0; 
                    border-radius: 12px; 
                    overflow: hidden; 
                    background: #FFFFFF; 
                    box-shadow: 0 1px 3px rgba(0,0,0,0.02);
                }
                
                /* En-têtes des jours */
                .rbc-header { 
                    padding: 16px 8px; 
                    font-size: 12px; 
                    font-weight: 700; 
                    color: #64748B; 
                    text-transform: uppercase; 
                    border-bottom: 1px solid #E2E8F0;
                    background: #F8FAFC;
                }
                .rbc-header + .rbc-header { border-left: 1px solid #E2E8F0; }
                
                /* Cellules des jours */
                .rbc-day-bg + .rbc-day-bg { border-left: 1px solid #E2E8F0; }
                .rbc-month-row + .rbc-month-row { border-top: 1px solid #E2E8F0; }
                .rbc-off-range-bg { background: #F8FAFC; }
                
                /* Jour actuel (Aujourd'hui) */
                .rbc-today { background-color: #EFF6FF !important; }
                .rbc-date-cell.rbc-now { font-weight: 800; color: #2563EB; }
                
                /* Numéros des jours */
                .rbc-date-cell { padding: 8px; font-size: 13px; font-weight: 500; color: #0F172A; }
                
                /* Ligne de temps (Semaine/Jour) */
                .rbc-timeslot-group { border-bottom: 1px solid #F1F5F9; }
                .rbc-time-content { border-top: 1px solid #E2E8F0; }
                .rbc-time-header.rbc-overflowing { border-right: none; }
                
                /* Boutons de la barre d'outils */
                .rbc-toolbar { margin-bottom: 24px; }
                .rbc-toolbar-label { font-size: 18px; font-weight: 700; color: #0F172A; text-transform: capitalize; }
                .rbc-btn-group { display: flex; background: #F1F5F9; padding: 4px; border-radius: 8px; border: 1px solid #E2E8F0; gap: 2px; }
                .rbc-btn-group button { 
                    background: transparent; color: #64748B; border: none; padding: 8px 16px; 
                    border-radius: 6px; font-size: 13px; font-weight: 500; cursor: pointer; transition: all 0.2s;
                }
                .rbc-btn-group button:hover { color: #0F172A; }
                .rbc-btn-group button.rbc-active { background: #FFFFFF; color: #0F172A; font-weight: 600; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
                
                /* Désactiver le focus outline moche par défaut */
                .rbc-btn-group button:focus, .rbc-event:focus { outline: none; }
            `}</style>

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
                
                {/* ── HEADER ── */}
                <div style={{ marginBottom: '40px' }}>
                    <h1 style={{ fontSize: '32px', fontWeight: 800, color: '#0F172A', margin: '0 0 8px 0', letterSpacing: '-0.02em' }}>
                        Planning d'Interventions
                    </h1>
                    <p style={{ fontSize: '16px', color: '#64748B', margin: 0 }}>
                        Vue détaillée de votre agenda et de vos prochaines opérations de maintenance.
                    </p>
                </div>

                {/* ── CALENDAR WRAPPER ── */}
                <div style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid #E2E8F0', padding: '32px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                    {loading ? (
                        <div style={{ padding: '80px', textAlign: 'center', color: '#64748B', fontSize: '15px' }}>
                            <span style={{ display: 'inline-block', animation: 'spin 1s linear infinite', marginRight: '8px' }}>⏳</span> Synchronisation de l'agenda...
                        </div>
                    ) : (
                        <Calendar
                            localizer={localizer}
                            events={events}
                            startAccessor="start"
                            endAccessor="end"
                            style={{ height: 750 }}
                            
                            date={dateCourante}
                            onNavigate={(nouvelleDate) => setDateCourante(nouvelleDate)}
                            view={vueCourante}
                            onView={(nouvelleVue) => setVueCourante(nouvelleVue)}
                            
                            onSelectEvent={(e) => setSelectedEvent(e.resource)}
                            eventPropGetter={eventStyleGetter}
                            views={['month', 'week', 'day', 'agenda']}
                            messages={{
                                next: "Suivant", previous: "Précédent", today: "Aujourd'hui",
                                month: "Mois", week: "Semaine", day: "Jour", agenda: "Liste",
                                noEventsInRange: "Aucune intervention planifiée sur cette période.",
                                showMore: total => `+ ${total} interventions`
                            }}
                        />
                    )}
                </div>
            </div>

            {/* ══════════════════════ MODALE DE CONSULTATION ══════════════════════ */}
            {selectedEvent && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1050, padding: '24px' }}>
                    <div style={{ background: '#FFFFFF', width: '100%', maxWidth: '550px', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 20px 40px -10px rgba(0,0,0,0.15)', display: 'flex', flexDirection: 'column' }}>
                        
                        {/* Modal Header */}
                        <div style={{ padding: '32px 32px 24px', borderBottom: '1px solid #E2E8F0', position: 'relative' }}>
                            <button onClick={() => setSelectedEvent(null)} style={{ position: 'absolute', top: '24px', right: '24px', background: '#F1F5F9', border: 'none', width: '32px', height: '32px', borderRadius: '50%', color: '#475569', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
                            <span style={{ display: 'inline-block', padding: '4px 8px', background: '#F1F5F9', borderRadius: '6px', fontFamily: 'monospace', fontSize: '12px', color: '#475569', marginBottom: '12px', fontWeight: 600 }}>INT-{selectedEvent.idIntervention}</span>
                            <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 700, color: '#0F172A' }}>{selectedEvent.titre}</h3>
                        </div>
                        
                        {/* Modal Body */}
                        <div style={{ padding: '32px', background: '#FAFAFA', display: 'flex', flexDirection: 'column', gap: '24px' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                                <div>
                                    <p style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '0.05em' }}>Date Planifiée</p>
                                    <p style={{ fontSize: '14px', fontWeight: 500, color: '#0F172A', margin: 0 }}>
                                        {new Date(selectedEvent.datePlanifiee).toLocaleString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                </div>
                                <div>
                                    <p style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '0.05em' }}>Statut Actuel</p>
                                    <StatusPill status={selectedEvent.statutIntervention} />
                                </div>
                            </div>
                            
                            {/* Optionnel : Description ou infos supplémentaires si disponibles */}
                            {selectedEvent.description && (
                                <div>
                                    <p style={{ fontSize: '12px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '0.05em' }}>Description</p>
                                    <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', padding: '16px', borderRadius: '8px', fontSize: '14px', color: '#475569', lineHeight: 1.6 }}>
                                        {selectedEvent.description}
                                    </div>
                                </div>
                            )}
                        </div>
                        
                        {/* Modal Footer (Boutons) */}
                        <div style={{ padding: '24px 32px', borderTop: '1px solid #E2E8F0', background: '#FFFFFF', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                            <button onClick={() => setSelectedEvent(null)} style={{ padding: '10px 20px', border: '1px solid #E2E8F0', background: '#FFFFFF', color: '#475569', borderRadius: '8px', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}>
                                Annuler
                            </button>
                            
                            {/* LE NOUVEAU BOUTON "VOIR DÉTAILS" */}
                            <button 
                                onClick={() => navigate('/technicien/missions')} 
                                style={{ 
                                    padding: '10px 24px', 
                                    border: 'none', 
                                    background: '#0F172A', 
                                    color: '#FFFFFF', 
                                    borderRadius: '8px', 
                                    fontSize: '14px', 
                                    fontWeight: 600, 
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px'
                                }}
                            >
                                Voir les détails
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                            </button>
                        </div>

                    </div>
                </div>
            )}
        </div>
    );
}