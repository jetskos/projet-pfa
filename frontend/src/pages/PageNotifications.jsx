import React, { useState, useEffect } from 'react';
import api from '../services/api';
import NavBar from '../components/NavBar';

export default function PageNotifications() {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    
    const userId = localStorage.getItem('user_id');
    const userName = localStorage.getItem('user_name') || 'Utilisateur';
    const userRole = localStorage.getItem('user_role') || 'Employé';

    let navLinks = [];
    let homeLink = "/";

    if (userRole.includes('Administrateur') || userRole.includes('Système')) {
        homeLink = "/admin";
        navLinks = [
            { nom: "Vue d'ensemble", path: "/admin" },
            { nom: "Comptes & Accès", path: "/admin/utilisateurs" },
            { nom: "Configuration", path: "/admin/systeme" }
        ];
    } else if (userRole.includes('Responsable') || userRole.includes('Supervision')) {
        homeLink = "/responsable";
        navLinks = [
            { nom: "Accueil", path: "/responsable" },
            { nom: "Supervision", path: "/responsable/supervision" },
            { nom: "Parc Informatique", path: "/responsable/parc" },
            { nom: "Préventif", path: "/responsable/preventif" },
            { nom: "Rapports", path: "/responsable/rapports" }
        ];
    } else if (userRole.includes('Technicien') || userRole.includes('Support')) {
        homeLink = "/technicien";
        navLinks = [
            { nom: "Accueil", path: "/technicien" },
            { nom: "Mes Missions", path: "/technicien/missions" },
            { nom: "Calendrier", path: "/technicien/calendrier" },
            { nom: "inventaire", path: "/technicien/inventaire" }
        ];
    } else {
        homeLink = "/demandeur";
        navLinks = [
            { nom: "Accueil", path: "/demandeur" },
            { nom: "Nouveau Ticket", path: "/demandeur/nouveau" },
            { nom: "Mes Réclamations", path: "/demandeur/suivi" }
        ];
    }

    useEffect(() => {
        const fetchToutesNotifications = async () => {
            try {
                const res = await api.get(`/notifications/toutes/${userId}`);
                setNotifications(res.data);
            } catch (error) {
                console.error("Erreur historique:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchToutesNotifications();
    }, [userId]);

    const marquerCommeLue = async (id, estDejaLue) => {
        if (estDejaLue) return;
        try {
            await api.patch(`/notifications/${id}/lire`);
            setNotifications(notifications.map(n => n.idNotification === id ? { ...n, lue: true } : n));
        } catch (error) {
            console.error(error);
        }
    };

    const toutMarquerCommeLu = async () => {
        try {
            await api.patch(`/notifications/tout-lire/${userId}`);
            setNotifications(notifications.map(n => ({ ...n, lue: true })));
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <div style={{ minHeight: '100vh', background: '#fafafa', fontFamily: "'Inter', system-ui, sans-serif" }}>
            <NavBar utilisateur={userName} role={userRole} homeLink={homeLink} liens={navLinks} />

            <div style={{ maxWidth: '900px', margin: '0 auto', padding: '40px 20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '32px' }}>
                    <div>
                        <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#111827', margin: '0 0 8px 0' }}>Historique des Notifications</h1>
                        <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>Consultez toutes les alertes liées à votre activité.</p>
                    </div>
                    <button 
                        onClick={toutMarquerCommeLu}
                        style={{ background: '#f3f4f6', color: '#4b5563', border: '1px solid #d1d5db', padding: '8px 16px', borderRadius: '6px', fontSize: '13px', fontWeight: 500, cursor: 'pointer' }}
                    >
                        Tout marquer comme lu
                    </button>
                </div>

                <div style={{ background: '#fff', borderRadius: '8px', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
                    {loading ? (
                        <div style={{ padding: '40px', textAlign: 'center', color: '#6b7280' }}>Chargement...</div>
                    ) : notifications.length === 0 ? (
                        <div style={{ padding: '40px', textAlign: 'center', color: '#6b7280' }}>Votre boîte de réception est vide.</div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            {notifications.map(notif => (
                                <div 
                                    key={notif.idNotification} 
                                    onClick={() => marquerCommeLue(notif.idNotification, notif.lue)}
                                    style={{ 
                                        padding: '20px 24px', borderBottom: '1px solid #f3f4f6', 
                                        background: notif.lue ? '#ffffff' : '#eff6ff', 
                                        cursor: notif.lue ? 'default' : 'pointer', transition: 'background 0.2s'
                                    }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            {!notif.lue && <div style={{ width: '8px', height: '8px', background: '#3b82f6', borderRadius: '50%' }}></div>}
                                            <span style={{ fontSize: '12px', fontWeight: 600, color: notif.lue ? '#6b7280' : '#1d4ed8', textTransform: 'uppercase' }}>Système GMAO</span>
                                        </div>
                                        <span style={{ fontSize: '12px', color: '#9ca3af' }}>{new Date(notif.dateEnvoi).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                                    </div>
                                    <p style={{ margin: 0, fontSize: '14px', color: notif.lue ? '#4b5563' : '#111827', fontWeight: notif.lue ? 400 : 500 }}>
                                        {notif.message}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}