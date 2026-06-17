import React, { useState, useEffect } from 'react';
import api from '../services/api';
import NavBar from '../components/NavBar';
import PageHeader from '../components/PageHeader';
import LoadingIndicator from '../components/LoadingIndicator';

export default function DashboardAdmin() {
    const [stats, setStats] = useState({ totalUsers: 0, techs: 0, serveursActifs: 0 });
    const [loading, setLoading] = useState(true);

    const userName = localStorage.getItem('user_name') || 'Administrateur';
    const userRole = localStorage.getItem('user_role') || 'Supervision Système';

    useEffect(() => {
        const fetchSystemHealth = async () => {
            try {
                // Simulation d'appels groupés (à connecter à vos futures routes globales)
                const [resUsers, resEquip] = await Promise.all([
                    api.get('/utilisateurs/tous'),
                    api.get('/equipements/tous')
                ]);
                
                setStats({
                    totalUsers: resUsers.data.length,
                    techs: resUsers.data.filter(u => u.role === 'TECHNICIEN').length,
                    equipementsTotal: resEquip.data.length
                });
            } catch (error) {
                console.error("Erreur de synchronisation système:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchSystemHealth();
    }, []);

    return (
        <div className="bg-light" style={{ minHeight: '100vh', fontFamily: 'Inter, system-ui, sans-serif' }}>
            <NavBar 
                utilisateur={userName} 
                role={userRole} 
                homeLink="/admin"
                liens={[
                    { nom: "Accueil", path: "/responsable" },
                    { nom: "Vue d'ensemble", path: "/admin", active: true },
                    { nom: "Comptes & Accès", path: "/admin/utilisateurs", active: false },
                    { nom: "Configuration", path: "/admin/systeme", active: false }
                    
                ]}
            />

            <div className="container py-5">
                <PageHeader 
                    title={`Bonjour, ${userName.split(' ')[0]}`} 
                    subtitle="Voici le résumé de l'état de la plateforme technique." 
                />

                {loading ? (
                    <LoadingIndicator text="Analyse de la santé du système..." />
                ) : (
                    <>
                        <div className="row g-4 mb-5">
                            <div className="col-md-4">
                                <div className="card border-0 shadow-sm rounded-2 p-4 h-100">
                                    <div className="text-muted fw-bold mb-2" style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Ressources Humaines</div>
                                    <h2 className="m-0 fw-bold text-dark">{stats.totalUsers} Utilisateurs</h2>
                                    <p className="text-muted small mt-2 mb-0">Dont {stats.techs} techniciens certifiés</p>
                                </div>
                            </div>
                            <div className="col-md-4">
                                <div className="card border-0 shadow-sm rounded-2 p-4 h-100 bg-dark text-white">
                                    <div className="text-white-50 fw-bold mb-2" style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Parc Matériel</div>
                                    <h2 className="m-0 fw-bold">{stats.equipementsTotal} Équipements</h2>
                                    <p className="text-white-50 small mt-2 mb-0">Actifs sous surveillance GMAO</p>
                                </div>
                            </div>
                            <div className="col-md-4">
                                <div className="card border-0 shadow-sm rounded-2 p-4 h-100">
                                    <div className="text-muted fw-bold mb-2" style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Santé Serveur (API)</div>
                                    <h2 className="m-0 fw-bold text-success">Opérationnel</h2>
                                    <p className="text-muted small mt-2 mb-0">Latence moyenne : 45ms</p>
                                </div>
                            </div>
                        </div>

                        {/* Section Activité Récente (Statique pour le moment) */}
                        <div className="card border-0 shadow-sm rounded-2">
                            <div className="card-header bg-white border-bottom py-3 px-4">
                                <h6 className="m-0 fw-bold text-dark">Derniers événements système</h6>
                            </div>
                            <div className="card-body p-0">
                                <ul className="list-group list-group-flush">
                                    <li className="list-group-item px-4 py-3 d-flex justify-content-between align-items-center">
                                        <div>
                                            <span className="fw-medium text-dark" style={{ fontSize: '13px' }}>Nouvelle connexion administrateur détectée</span>
                                            <div className="text-muted" style={{ fontSize: '12px' }}>IP: 192.168.1.15 - Localisation: Interne</div>
                                        </div>
                                        <span className="text-muted" style={{ fontSize: '12px' }}>À l'instant</span>
                                    </li>
                                    <li className="list-group-item px-4 py-3 d-flex justify-content-between align-items-center bg-light">
                                        <div>
                                            <span className="fw-medium text-dark" style={{ fontSize: '13px' }}>Sauvegarde automatique de la base de données</span>
                                            <div className="text-muted" style={{ fontSize: '12px' }}>Volume: 45 MB - Status: Succès</div>
                                        </div>
                                        <span className="text-muted" style={{ fontSize: '12px' }}>Il y a 3 heures</span>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}