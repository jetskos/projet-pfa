import React from 'react';
import { Link } from 'react-router-dom';
import NavBar from '../components/NavBar';
// import Aurora from '../components/Aurora'; // <-- À décommenter quand tu as le composant React Bits

export default function WelcomeResponsable() {
    const userName = localStorage.getItem('user_name') || 'Responsable';
    const userRole = localStorage.getItem('user_role') || 'Supervision';

    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden', fontFamily: "'Inter', system-ui, sans-serif" }}>
            
            {/* L'animation React Bits en arrière-plan absolu */}
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: -1, background: '#0a0a0a' }}>
                {/* <Aurora colorStops={["#3A29FF", "#FF94B4", "#FF3232"]} speed={0.5} /> */}
                {/* Fallback en attendant React Bits : un beau dégradé sombre */}
                <div style={{ width: '100%', height: '100%', background: 'linear-gradient(135deg, #111827 0%, #1e1b4b 100%)' }}></div>
            </div>

            {/* NavBar avec fond transparent */}
            <div style={{ background: 'rgba(255, 255, 255, 0.05)', backdropFilter: 'blur(10px)', borderBottom: '1px solid rgba(255, 255, 255, 0.1)' }}>
               <NavBar 
    utilisateur={userName} role={userRole} homeLink="/responsable"
    liens={[
        { nom: "Accueil", path: "/responsable" },
        { nom: "Supervision", path: "/responsable/supervision" },
        { nom: "Parc Informatique", path: "/responsable/parc" },
        { nom: "Préventif", path: "/responsable/preventif" },
        { nom: "Rapports", path: "/responsable/rapports" }
    ]}
/>
            </div>

            {/* Contenu principal (Glassmorphism) */}
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
                <div style={{ maxWidth: '1000px', width: '100%', zIndex: 1 }}>
                    
                    <div style={{ textAlign: 'center', marginBottom: '60px' }}>
                        <h1 style={{ fontSize: '48px', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.03em', marginBottom: '16px' }}>
                            Bienvenue, {userName.split(' ')[0]}
                        </h1>
                        <p style={{ fontSize: '18px', color: 'rgba(255, 255, 255, 0.7)', maxWidth: '600px', margin: '0 auto' }}>
                            Votre centre de commandement pour la gestion des interventions, du parc matériel et des équipes techniques.
                        </p>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }}>
                        
                        {/* Carte 1 : Supervision (L'ancien Dashboard) */}
                        <Link to="/responsable/supervision" style={{ textDecoration: 'none' }}>
                            <div style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '16px', padding: '32px', height: '100%', backdropFilter: 'blur(16px)', transition: 'transform 0.2s, background 0.2s', cursor: 'pointer' }}
                                 onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'; }}
                                 onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'; }}
                            >
                                <div style={{ width: '48px', height: '48px', background: 'rgba(59, 130, 246, 0.2)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#60a5fa', marginBottom: '20px' }}>
                                    <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
                                </div>
                                <h3 style={{ color: '#fff', fontSize: '18px', fontWeight: 600, margin: '0 0 8px 0' }}>Supervision Helpdesk</h3>
                                <p style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '14px', margin: 0, lineHeight: 1.5 }}>
                                    Gérez les nouveaux tickets, utilisez le Smart Dispatch et suivez les interventions en cours.
                                </p>
                            </div>
                        </Link>

                        {/* Carte 2 : Parc Informatique */}
                        <Link to="/responsable/parc" style={{ textDecoration: 'none' }}>
                            <div style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '16px', padding: '32px', height: '100%', backdropFilter: 'blur(16px)', transition: 'transform 0.2s, background 0.2s', cursor: 'pointer' }}
                                 onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'; }}
                                 onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'; }}
                            >
                                <div style={{ width: '48px', height: '48px', background: 'rgba(16, 185, 129, 0.2)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#34d399', marginBottom: '20px' }}>
                                    <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
                                </div>
                                <h3 style={{ color: '#fff', fontSize: '18px', fontWeight: 600, margin: '0 0 8px 0' }}>Parc Informatique</h3>
                                <p style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '14px', margin: 0, lineHeight: 1.5 }}>
                                    Ajoutez des serveurs, routeurs ou climatiseurs et surveillez leur état de santé.
                                </p>
                            </div>
                        </Link>

                        {/* Carte 3 : Rapports */}
                        <Link to="/responsable/rapports" style={{ textDecoration: 'none' }}>
                            <div style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '16px', padding: '32px', height: '100%', backdropFilter: 'blur(16px)', transition: 'transform 0.2s, background 0.2s', cursor: 'pointer' }}
                                 onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'; }}
                                 onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'; }}
                            >
                                <div style={{ width: '48px', height: '48px', background: 'rgba(245, 158, 11, 0.2)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fbbf24', marginBottom: '20px' }}>
                                    <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
                                </div>
                                <h3 style={{ color: '#fff', fontSize: '18px', fontWeight: 600, margin: '0 0 8px 0' }}>Rapports & Validations</h3>
                                <p style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: '14px', margin: 0, lineHeight: 1.5 }}>
                                    Lisez les rapports de clôture soumis par les techniciens et approuvez-les.
                                </p>
                            </div>
                        </Link>

                    </div>
                </div>
            </div>
        </div>
    );
}