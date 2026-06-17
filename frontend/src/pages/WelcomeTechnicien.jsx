import React from 'react';
import { Link } from 'react-router-dom';
import NavBar from '../components/NavBar';
// import Particles from '../components/Particles'; // <-- Animation React Bits recommandée ici

export default function WelcomeTechnicien() {
    const userName = localStorage.getItem('user_name') || 'Technicien';
    const userRole = localStorage.getItem('user_role') || 'Support';

    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden', fontFamily: "'Inter', system-ui, sans-serif" }}>
            
            {/* Arrière-plan (Particles ou dégradé technique) */}
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: -1, background: '#0f172a' }}>
                <div style={{ width: '100%', height: '100%', background: 'radial-gradient(circle at top right, #1e3a8a 0%, #0f172a 100%)' }}></div>
            </div>

            <div style={{ background: 'rgba(255, 255, 255, 0.03)', backdropFilter: 'blur(10px)', borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
             <NavBar 
                       utilisateur={userName} role={userRole} homeLink="/technicien"
                  liens={[
                         { nom: "Accueil", path: "/technicien" },
                         { nom: "Mes Missions", path: "/technicien/missions" },
                         { nom: "Calendrier", path: "/technicien/calendrier" },
                         { nom: "Inventaire", path: "/technicien/inventaire" }
    ]}
/>
            </div>

            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
                <div style={{ maxWidth: '900px', width: '100%', zIndex: 1 }}>
                    
                    <div style={{ textAlign: 'center', marginBottom: '50px' }}>
                        <div style={{ display: 'inline-block', padding: '6px 16px', background: 'rgba(59, 130, 246, 0.2)', color: '#93c5fd', borderRadius: '20px', fontSize: '13px', fontWeight: 600, marginBottom: '16px', border: '1px solid rgba(59, 130, 246, 0.3)' }}>
                            Espace Intervention
                        </div>
                        <h1 style={{ fontSize: '42px', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.02em', marginBottom: '16px' }}>
                            Prêt pour le terrain, {userName.split(' ')[0]} ?
                        </h1>
                        <p style={{ fontSize: '16px', color: '#94a3b8', maxWidth: '500px', margin: '0 auto' }}>
                            Consultez vos ordres de travail, mettez à jour le statut de vos interventions et clôturez vos tickets.
                        </p>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px', maxWidth: '700px', margin: '0 auto' }}>
                        <Link to="/technicien/missions" style={{ textDecoration: 'none' }}>
                            <div style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '16px', padding: '32px', height: '100%', backdropFilter: 'blur(12px)', transition: 'all 0.2s', cursor: 'pointer' }}
                                 onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)'; }}
                                 onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'; }}
                            >
                                <div style={{ width: '48px', height: '48px', background: 'rgba(59, 130, 246, 0.2)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#60a5fa', marginBottom: '20px' }}>
                                    <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                                </div>
                                <h3 style={{ color: '#fff', fontSize: '18px', fontWeight: 600, margin: '0 0 8px 0' }}>Mes Missions</h3>
                                <p style={{ color: '#94a3b8', fontSize: '14px', margin: 0 }}>Accédez aux tickets qui vous sont assignés et rédigez vos rapports.</p>
                            </div>
                        </Link>

                        <Link to="/technicien/inventaire" style={{ textDecoration: 'none' }}>
                            <div style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '16px', padding: '32px', height: '100%', backdropFilter: 'blur(12px)', transition: 'all 0.2s', cursor: 'pointer' }}
                                 onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)'; }}
                                 onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'; }}
                            >
                                <div style={{ width: '48px', height: '48px', background: 'rgba(139, 92, 246, 0.2)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#a78bfa', marginBottom: '20px' }}>
                                    <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>
                                </div>
                                <h3 style={{ color: '#fff', fontSize: '18px', fontWeight: 600, margin: '0 0 8px 0' }}>Pièces & Inventaire</h3>
                                <p style={{ color: '#94a3b8', fontSize: '14px', margin: 0 }}>Vérifiez les pièces de rechange disponibles avant une intervention.</p>
                            </div>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}