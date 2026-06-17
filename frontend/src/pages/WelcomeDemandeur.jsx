import React from 'react';
import { Link } from 'react-router-dom';
import NavBar from '../components/NavBar';
// import Iridescence from '../components/Iridescence'; // <-- Animation très douce recommandée ici

export default function WelcomeDemandeur() {
    const userName = localStorage.getItem('user_name') || 'Employé';
    const userRole = localStorage.getItem('user_role') || 'Demandeur';

    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden', fontFamily: "'Inter', system-ui, sans-serif" }}>
            
            {/* Arrière-plan (Iridescence ou clair/accueillant) */}
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: -1, background: '#f8fafc' }}>
                <div style={{ width: '100%', height: '100%', background: 'linear-gradient(120deg, #fdfbfb 0%, #ebedee 100%)' }}></div>
            </div>

            <div style={{ background: 'rgba(255, 255, 255, 0.7)', backdropFilter: 'blur(10px)', borderBottom: '1px solid rgba(0, 0, 0, 0.05)' }}>
                <NavBar 
                    utilisateur={userName} role={userRole} homeLink="/demandeur"
                    liens={[
                        { nom: "Accueil", path: "/demandeur", active: true },
                        { nom: "Nouveau Ticket", path: "/demandeur/nouveau" },
                        { nom: "Mes Réclamations", path: "/demandeur/suivi" }
                    ]}
                />
            </div>

            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
                <div style={{ maxWidth: '800px', width: '100%', zIndex: 1 }}>
                    
                    <div style={{ textAlign: 'center', marginBottom: '50px' }}>
                        <h1 style={{ fontSize: '42px', fontWeight: 800, color: '#111827', letterSpacing: '-0.03em', marginBottom: '16px' }}>
                            Comment pouvons-nous vous aider ?
                        </h1>
                        <p style={{ fontSize: '18px', color: '#4b5563', maxWidth: '500px', margin: '0 auto' }}>
                            Signalez une panne ou suivez l'avancement de vos demandes en cours. L'équipe technique est à votre écoute.
                        </p>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px' }}>
                        <Link to="/demandeur/nouveau" style={{ textDecoration: 'none' }}>
                            <div style={{ background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '16px', padding: '32px', height: '100%', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', transition: 'all 0.2s', cursor: 'pointer' }}
                                 onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1)'; }}
                                 onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.05)'; }}
                            >
                                <div style={{ width: '48px', height: '48px', background: '#eff6ff', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', marginBottom: '20px' }}>
                                    <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14"/></svg>
                                </div>
                                <h3 style={{ color: '#111827', fontSize: '18px', fontWeight: 600, margin: '0 0 8px 0' }}>Déclarer un incident</h3>
                                <p style={{ color: '#6b7280', fontSize: '14px', margin: 0 }}>Un équipement est en panne ? Créez un ticket pour qu'un technicien intervienne.</p>
                            </div>
                        </Link>

                        <Link to="/demandeur/suivi" style={{ textDecoration: 'none' }}>
                            <div style={{ background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '16px', padding: '32px', height: '100%', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', transition: 'all 0.2s', cursor: 'pointer' }}
                                 onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1)'; }}
                                 onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.05)'; }}
                            >
                                <div style={{ width: '48px', height: '48px', background: '#fef2f2', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#dc2626', marginBottom: '20px' }}>
                                    <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                                </div>
                                <h3 style={{ color: '#111827', fontSize: '18px', fontWeight: 600, margin: '0 0 8px 0' }}>Suivre mes tickets</h3>
                                <p style={{ color: '#6b7280', fontSize: '14px', margin: 0 }}>Consultez l'état de vos demandes et lisez les rapports de clôture.</p>
                            </div>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}