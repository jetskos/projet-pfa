import React, { useState, useEffect } from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import api from '../services/api';
import NavBar from '../components/NavBar';
import StatusBadge from '../components/StatusBadge';

import 'moment/locale/fr';
moment.locale('fr');
const localizer = momentLocalizer(moment);

export default function TechnicienCalendrier() {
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
                    title: `INT-${mission.idIntervention} : ${mission.titre}`,
                    start: new Date(mission.datePlanifiee),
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

    const eventStyleGetter = (event) => {
        let backgroundColor = '#374151'; // Gris moyen par défaut
        
        if (event.resource.statutIntervention === 'TERMINE') {
            backgroundColor = '#166534'; // Vert
        } else if (event.resource.statutIntervention === 'EN_COURS') {
            backgroundColor = '#2563eb'; // Bleu
        }

        return {
            style: {
                backgroundColor,
                borderRadius: '4px',
                opacity: 0.9,
                color: '#ffffff',
                border: 'none',
                display: 'block',
                fontSize: '11px',
                fontWeight: 600,
                padding: '2px 6px'
            }
        };
    };

    return (
        <div style={{ minHeight: '100vh', background: '#fafafa', fontFamily: "'Inter', system-ui, sans-serif" }}>
            {/* Surcharge CSS pour nettoyer l'apparence par défaut du calendrier React Big Calendar */}
            <style>{`
                .rbc-calendar { font-family: 'Inter', sans-serif; border: none; }
                .rbc-month-view, .rbc-time-view, .rbc-agenda-view { border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; background: #fff; }
                .rbc-header { padding: 12px; font-size: 12px; font-weight: 600; color: #4b5563; text-transform: uppercase; border-bottom: 1px solid #e5e7eb; }
                .rbc-today { background-color: #eff6ff !important; }
                .rbc-btn-group button { color: #374151; border-color: #d1d5db; font-size: 13px; font-weight: 500; }
                .rbc-btn-group button.rbc-active { background-color: #f3f4f6; box-shadow: inset 0 3px 5px rgba(0,0,0,.05); }
                .rbc-toolbar button:hover { background-color: #f9fafb; }
            `}</style>

            <NavBar 
                utilisateur={userName} role={userRole} homeLink="/technicien"
                liens={[
                    { nom: "Mes missions", path: "/technicien" },
                    { nom: "Calendrier", path: "/technicien/calendrier" },
                    { nom: "Inventaire Magasin", path: "/technicien/inventaire" }
                ]}
            />

            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
                <div style={{ marginBottom: '32px' }}>
                    <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#111827', margin: '0 0 8px 0' }}>Agenda des opérations</h1>
                    <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>Visualisation et planification de vos interventions techniques.</p>
                </div>

                <div style={{ background: '#ffffff', borderRadius: '8px', border: '1px solid #e5e7eb', padding: '24px' }}>
                    {loading ? (
                        <div style={{ padding: '40px', textAlign: 'center', color: '#6b7280' }}>Synchronisation de l'agenda...</div>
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
                                month: "Mois", week: "Semaine", day: "Jour", agenda: "Planning Détaillé",
                                noEventsInRange: "Aucune intervention planifiée.",
                                showMore: total => `+ ${total} interventions`
                            }}
                        />
                    )}
                </div>
            </div>

            {/* Modale de consultation */}
            {selectedEvent && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(17, 24, 39, 0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1050 }}>
                    <div style={{ background: '#fff', width: '500px', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}>
                        <div style={{ padding: '20px 24px', background: '#111827', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: '#fff' }}>Détails de la mission</h3>
                            <button onClick={() => setSelectedEvent(null)} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#9ca3af' }}>×</button>
                        </div>
                        <div style={{ padding: '24px' }}>
                            <div style={{ marginBottom: '24px' }}>
                                <h4 style={{ fontSize: '16px', fontWeight: 600, color: '#111827', margin: '0 0 4px 0' }}>{selectedEvent.titre}</h4>
                                <p style={{ fontSize: '13px', color: '#6b7280', margin: 0 }}>Référence : INT-{selectedEvent.idIntervention}</p>
                            </div>
                            
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                <div>
                                    <p style={{ fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', marginBottom: '8px' }}>Date Planifiée</p>
                                    <p style={{ fontSize: '14px', fontWeight: 500, color: '#111827', margin: 0 }}>
                                        {new Date(selectedEvent.datePlanifiee).toLocaleString('fr-FR', { dateStyle: 'full', timeStyle: 'short' })}
                                    </p>
                                </div>
                                <div>
                                    <p style={{ fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', marginBottom: '8px' }}>Statut Actuel</p>
                                    <StatusBadge status={selectedEvent.statutIntervention} />
                                </div>
                            </div>
                        </div>
                        <div style={{ padding: '16px 24px', borderTop: '1px solid #e5e7eb', background: '#fafafa', display: 'flex', justifyContent: 'flex-end' }}>
                            <button onClick={() => setSelectedEvent(null)} style={{ padding: '10px 16px', border: '1px solid #d1d5db', background: '#fff', borderRadius: '6px', fontSize: '13px', fontWeight: 500, cursor: 'pointer' }}>Fermer</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}