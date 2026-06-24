import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import api from '../services/api';

const NavBar = ({ utilisateur, role, homeLink, liens }) => {
    const navigate = useNavigate();
    const location = useLocation();

    const [notifications, setNotifications] = useState([]);
    const [showNotifs, setShowNotifs] = useState(false);
    const userId = localStorage.getItem('user_id');

    const fetchNotifications = async () => {
        if (!userId) return;
        try {
            const res = await api.get(`/notifications/non-lues/${userId}`);
            const triees = res.data.sort((a, b) => new Date(b.dateEnvoi) - new Date(a.dateEnvoi));
            setNotifications(triees);
        } catch (error) {
            console.error("Erreur de chargement des notifications:", error);
        }
    };

    useEffect(() => {
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, [userId]);

    const handleLogout = () => {
        localStorage.removeItem('jwt_token');
        localStorage.removeItem('user_id');
        localStorage.removeItem('user_name');
        localStorage.removeItem('user_role');
        navigate('/login');
    };

    const getInitials = (name) => {
        if (!name) return "U";
        return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
    };

    const formatDate = (dateString) => {
        const d = new Date(dateString);
        return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) + ' - ' + d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });
    };

    return (
        <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom sticky-top py-3 shadow-sm" style={{ zIndex: 1040 }}>
            <div className="container">
                <Link to={homeLink || "/"} className="navbar-brand fw-bolder" style={{ letterSpacing: '-0.5px' }}>
                    <div className="d-flex align-items-center">
                        <span className="text-dark">Portail</span>
                        <span className="text-primary">Technique</span>
                    </div>
                </Link>
                
                <button className="navbar-toggler border-0 shadow-none" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
                    <span className="navbar-toggler-icon"></span>
                </button>
                
                <div className="collapse navbar-collapse" id="navbarNav">
                    <ul className="navbar-nav me-auto ms-lg-5 mb-2 mb-lg-0">
                        {liens && liens.map((lien, index) => {
                            const isActive = location.pathname === lien.path;
                            return (
                                <li className="nav-item me-4" key={index}>
                                    <Link 
                                        to={lien.path} 
                                        className={`nav-link px-0 ${isActive ? 'active fw-bold text-primary border-bottom border-primary border-2' : 'fw-medium text-muted'}`}
                                        style={{ transition: 'color 0.2s' }}
                                    >
                                        {lien.nom}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                    
                    <div className="d-flex align-items-center mt-3 mt-lg-0">
                        
                        {/* --- CLOCHE DE NOTIFICATIONS --- */}
                        <div className="position-relative me-4">
                            <button 
                                onClick={() => setShowNotifs(!showNotifs)}
                                className="btn btn-light rounded-circle p-2 d-flex align-items-center justify-content-center position-relative border"
                                style={{ width: '40px', height: '40px' }}
                            >
                                <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                                    <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                                </svg>
                                {notifications.length > 0 && (
                                    <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style={{ fontSize: '10px' }}>
                                        {notifications.length > 9 ? '9+' : notifications.length}
                                    </span>
                                )}
                            </button>

                            {/* Dropdown des Notifications */}
                            {showNotifs && (
                                <div className="position-absolute end-0 mt-2 bg-white border rounded-3 shadow-lg" style={{ width: '320px', maxHeight: '400px', overflowY: 'auto', zIndex: 1050 }}>
                                    <div className="p-3 border-bottom bg-light d-flex justify-content-between align-items-center">
                                        <h6 className="m-0 fw-bold text-dark">Notifications</h6>
                                        <span className="badge bg-primary rounded-pill">{notifications.length} nouvelles</span>
                                    </div>
                                    {notifications.length === 0 ? (
                                        <div className="p-4 text-center text-muted" style={{ fontSize: '13px' }}>
                                            Aucune nouvelle alerte.
                                        </div>
                                    ) : (
                                        <div className="list-group list-group-flush">
                                            {notifications.map(notif => (
                                                <div key={notif.idNotification} className="list-group-item list-group-item-action p-3 border-bottom">
                                                    <div className="d-flex justify-content-between align-items-start mb-1">
                                                        <span className="badge bg-danger bg-opacity-10 text-danger rounded-pill" style={{ fontSize: '10px' }}>Système</span>
                                                        <small className="text-muted" style={{ fontSize: '11px' }}>{formatDate(notif.dateEnvoi)}</small>
                                                    </div>
                                                    <p className="mb-0 text-dark fw-medium" style={{ fontSize: '13px', lineHeight: 1.4 }}>{notif.message}</p>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                    <div className="p-2 border-top bg-light text-center">
                                       <Link to="/notifications" onClick={() => setShowNotifs(false)} className="text-decoration-none text-primary fw-medium" style={{ fontSize: '12px' }}>
                                              Voir tout l'historique →
                                       </Link>
                                     </div>
                                </div>
                            )}
                        </div>
                        {/* ----------------------------- */}

                        {/* --- PROFIL UTILISATEUR CLIQUABLE --- */}
                        <Link to="/profil" className="d-flex align-items-center me-4 text-decoration-none">
                            <div 
                                className="bg-light text-primary d-flex justify-content-center align-items-center rounded-circle fw-bold me-3 shadow-sm" 
                                style={{ width: '40px', height: '40px', fontSize: '14px', transition: 'all 0.2s', border: '2px solid transparent' }} 
                                onMouseEnter={e => e.currentTarget.style.borderColor = '#2563eb'} 
                                onMouseLeave={e => e.currentTarget.style.borderColor = 'transparent'}
                            >
                                {getInitials(utilisateur)}
                            </div>
                            <div className="text-start d-none d-lg-block">
                                <div className="fw-bold text-dark lh-1" style={{ fontSize: '14px', color: '#111827' }}>{utilisateur}</div>
                                <div className="text-muted mt-1" style={{ fontSize: '12px' }}>{role}</div>
                            </div>
                        </Link>

                        <button className="btn btn-outline-secondary btn-sm fw-medium px-4 rounded-pill" onClick={handleLogout} style={{ fontSize: '13px' }}>
                            Déconnexion
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default NavBar;