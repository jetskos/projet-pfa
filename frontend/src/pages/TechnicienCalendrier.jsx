import React, { useState, useEffect } from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import api from '../services/api';
import NavBar from '../components/NavBar';
import PageHeader from '../components/PageHeader';
import LoadingIndicator from '../components/LoadingIndicator';
import StatusBadge from '../components/StatusBadge';

// Initialisation de la localisation en français pour le calendrier
import 'moment/locale/fr';
moment.locale('fr');
const localizer = momentLocalizer(moment);

export default function TechnicienCalendrier() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // États pour le contrôle de la navigation du calendrier
    const [dateCourante, setDateCourante] = useState(new Date());
    const [vueCourante, setVueCourante] = useState('month');
    
    // État pour gérer l'affichage de la modale au clic
    const [selectedEvent, setSelectedEvent] = useState(null);

    const userName = localStorage.getItem('user_name') || 'Technicien';
    const userRole = localStorage.getItem('user_role') || 'Planning';

    useEffect(() => {
        fetchMissions();
    }, []);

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
            console.error("Erreur lors du chargement de l'agenda:", error);
        } finally {
            setLoading(false);
        }
    };

    // Gestion de la modale
    const handleSelectEvent = (event) => {
        setSelectedEvent(event.resource);
    };

    const closeEventModal = () => {
        setSelectedEvent(null);
    };

    // Application d'un code couleur basé sur l'état de l'intervention
    const eventStyleGetter = (event) => {
        let backgroundColor = '#0f172a'; // Gris foncé par défaut
        
        if (event.resource.statutIntervention === 'TERMINE') {
            backgroundColor = '#166534'; // Vert institutionnel
        } else if (event.resource.statutIntervention === 'EN_COURS') {
            backgroundColor = '#1d4ed8'; // Bleu professionnel
        }

        return {
            style: {
                backgroundColor,
                borderRadius: '4px',
                opacity: 0.95,
                color: '#ffffff',
                border: 'none',
                display: 'block',
                fontSize: '12px',
                fontWeight: 500,
                padding: '2px 6px'
            }
        };
    };

    return (
        <div className="bg-light" style={{ minHeight: '100vh', fontFamily: 'Inter, system-ui, sans-serif' }}>
            <NavBar 
                utilisateur={userName} 
                role={userRole} 
                homeLink="/technicien"
                liens={[
                    { nom: "Mes missions", path: "/technicien", active: false },
                    { nom: "Calendrier", path: "/technicien/calendrier", active: true },
                    { nom: "Inventaire", path: "/technicien/inventaire", active: false }
                ]}
            />

            <div className="container py-5">
                <PageHeader 
                    title="Agenda des opérations" 
                    subtitle="Visualisation et planification de vos interventions techniques." 
                />

                <div className="card border-0 shadow-sm rounded-2 p-4 mt-4 bg-white">
                    {loading ? (
                        <LoadingIndicator />
                    ) : (
                        <Calendar
                            localizer={localizer}
                            events={events}
                            startAccessor="start"
                            endAccessor="end"
                            style={{ height: 700 }}
                            
                            // Contrôle explicite de la navigation et des vues
                            date={dateCourante}
                            onNavigate={(nouvelleDate) => setDateCourante(nouvelleDate)}
                            view={vueCourante}
                            onView={(nouvelleVue) => setVueCourante(nouvelleVue)}
                            
                            onSelectEvent={handleSelectEvent}
                            eventPropGetter={eventStyleGetter}
                            views={['month', 'week', 'day', 'agenda']}
                            messages={{
                                next: "Suivant",
                                previous: "Précédent",
                                today: "Aujourd'hui",
                                month: "Mois",
                                week: "Semaine",
                                day: "Jour",
                                agenda: "Planning Détaillé",
                                noEventsInRange: "Aucune intervention planifiée sur cette période.",
                                showMore: total => `+ ${total} interventions`
                            }}
                        />
                    )}
                </div>
            </div>

            {/* Modale de consultation détaillée */}
            {selectedEvent && (
                <div className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center" style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)', zIndex: 1050 }}>
                    <div className="card border-0 shadow" style={{ width: '500px', borderRadius: '8px' }}>
                        <div className="card-header bg-dark text-white border-0 px-4 py-3 d-flex justify-content-between align-items-center">
                            <h5 className="m-0 fw-medium" style={{ fontSize: '15px' }}>Détails de l'intervention</h5>
                            <button type="button" className="btn-close btn-close-white" onClick={closeEventModal}></button>
                        </div>
                        <div className="card-body p-4 bg-white">
                            <div className="mb-4">
                                <h6 className="fw-bold text-dark mb-1" style={{ fontSize: '15px' }}>{selectedEvent.titre}</h6>
                                <p className="text-muted small mb-0">Référence système : INT-{selectedEvent.idIntervention}</p>
                            </div>
                            
                            <div className="row mb-3">
                                <div className="col-6">
                                    <p className="text-uppercase text-muted mb-1" style={{ fontSize: '10px', letterSpacing: '0.05em', fontWeight: 600 }}>Date Planifiée</p>
                                    <p className="fw-medium text-dark m-0" style={{ fontSize: '13px' }}>
                                        {new Date(selectedEvent.datePlanifiee).toLocaleString('fr-FR', { dateStyle: 'full', timeStyle: 'short' })}
                                    </p>
                                </div>
                                <div className="col-6">
                                    <p className="text-uppercase text-muted mb-1" style={{ fontSize: '10px', letterSpacing: '0.05em', fontWeight: 600 }}>Statut Actuel</p>
                                    <div className="mt-1">
                                        <StatusBadge status={selectedEvent.statutIntervention} />
                                    </div>
                                </div>
                            </div>

                            <div className="d-flex justify-content-end border-top pt-4 mt-3">
                                <button type="button" className="btn btn-light border fw-medium px-4" onClick={closeEventModal}>Fermer</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}