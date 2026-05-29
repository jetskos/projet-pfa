import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

const NavBar = ({ utilisateur, role, homeLink, liens }) => {
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        localStorage.removeItem('jwt_token');
        navigate('/login');
    };

    // Fonction pour extraire les initiales (ex: "Martin Dubois" -> "MD")
    const getInitials = (name) => {
        if (!name) return "U";
        return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
    };

    return (
        <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom sticky-top py-3 shadow-sm" style={{ zIndex: 1040 }}>
            <div className="container">
                {/* Logo Minimaliste */}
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
                    {/* Liens Dynamiques */}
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
                    
                    {/* Profil Utilisateur & Action */}
                    <div className="d-flex align-items-center mt-3 mt-lg-0">
                        <div className="d-flex align-items-center me-4">
                            {/* Avatar généré */}
                            <div className="bg-light text-primary d-flex justify-content-center align-items-center rounded-circle fw-bold me-3" style={{ width: '40px', height: '40px', fontSize: '14px' }}>
                                {getInitials(utilisateur)}
                            </div>
                            <div className="text-start d-none d-lg-block">
                                <div className="fw-bold text-dark lh-1" style={{ fontSize: '14px' }}>{utilisateur}</div>
                                <div className="text-muted mt-1" style={{ fontSize: '12px' }}>{role}</div>
                            </div>
                        </div>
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