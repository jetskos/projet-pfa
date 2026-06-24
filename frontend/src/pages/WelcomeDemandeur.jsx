import React from 'react';
import { Link } from 'react-router-dom';
import NavBar from '../components/NavBar';

export default function WelcomeDemandeur() {
    const userName = localStorage.getItem('user_name') || 'Employé';
    const userRole = localStorage.getItem('user_role') || 'Demandeur';

    return (
        <div style={{ 
            minHeight: '100vh', 
            display: 'flex', 
            flexDirection: 'column', 
            position: 'relative', 
            overflow: 'hidden', 
            fontFamily: "'Inter', system-ui, sans-serif",
            // Background image with overlay
            backgroundImage: 'url(https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1920&h=1080&fit=crop)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundAttachment: 'fixed',
            backgroundRepeat: 'no-repeat'
        }}>
            
            {/* ─── ANIMATED BACKGROUND LAYERS ─── */}
            
            {/* Dark Overlay - Main */}
            <div style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'rgba(248, 250, 252, 0.92)',
                backdropFilter: 'blur(8px)',
                zIndex: 0
            }}></div>

            {/* Animated Gradient Overlay - Flowing */}
            <div style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: `
                    linear-gradient(45deg, 
                        rgba(226, 232, 240, 0.5) 0%,
                        rgba(248, 250, 252, 0.3) 25%,
                        rgba(241, 245, 249, 0.5) 50%,
                        rgba(248, 250, 252, 0.3) 75%,
                        rgba(226, 232, 240, 0.5) 100%
                    )
                `,
                animation: 'gradientFlow 15s ease-in-out infinite',
                zIndex: 0,
                pointerEvents: 'none'
            }}></div>

            {/* Floating Blob 1 - Top Right */}
            <div style={{
                position: 'fixed',
                width: '500px',
                height: '500px',
                background: 'radial-gradient(circle, rgba(59, 130, 246, 0.08) 0%, transparent 70%)',
                borderRadius: '50%',
                top: '-150px',
                right: '-150px',
                animation: 'float 20s ease-in-out infinite',
                zIndex: 0,
                pointerEvents: 'none'
            }}></div>

            {/* Floating Blob 2 - Bottom Left */}
            <div style={{
                position: 'fixed',
                width: '400px',
                height: '400px',
                background: 'radial-gradient(circle, rgba(139, 92, 246, 0.08) 0%, transparent 70%)',
                borderRadius: '50%',
                bottom: '-100px',
                left: '-100px',
                animation: 'float 25s ease-in-out infinite reverse',
                zIndex: 0,
                pointerEvents: 'none'
            }}></div>

            {/* Floating Blob 3 - Center */}
            <div style={{
                position: 'fixed',
                width: '300px',
                height: '300px',
                background: 'radial-gradient(circle, rgba(6, 182, 212, 0.06) 0%, transparent 70%)',
                borderRadius: '50%',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                animation: 'float 30s ease-in-out infinite',
                zIndex: 0,
                pointerEvents: 'none'
            }}></div>

            {/* Animated Particles - Subtle Background Motion */}
            <div style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: `
                    radial-gradient(2px 2px at 20px 30px, rgba(59, 130, 246, 0.15), rgba(255, 255, 255, 0)),
                    radial-gradient(2px 2px at 60px 70px, rgba(139, 92, 246, 0.1), rgba(255, 255, 255, 0)),
                    radial-gradient(1px 1px at 50px 50px, rgba(6, 182, 212, 0.1), rgba(255, 255, 255, 0)),
                    radial-gradient(1px 1px at 130px 80px, rgba(59, 130, 246, 0.1), rgba(255, 255, 255, 0)),
                    radial-gradient(2px 2px at 90px 10px, rgba(139, 92, 246, 0.08), rgba(255, 255, 255, 0))
                `,
                backgroundSize: '200px 200px',
                animation: 'particleFlow 20s linear infinite',
                zIndex: 0,
                pointerEvents: 'none'
            }}></div>

            {/* Gradient Light Rays - Diagonal */}
            <div style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: `
                    linear-gradient(135deg, 
                        rgba(59, 130, 246, 0.05) 0%,
                        rgba(255, 255, 255, 0) 50%,
                        rgba(139, 92, 246, 0.05) 100%
                    )
                `,
                animation: 'shimmer 8s ease-in-out infinite',
                zIndex: 0,
                pointerEvents: 'none'
            }}></div>

            {/* NavBar with Glassmorphism */}
            <div style={{ 
                background: 'rgba(255, 255, 255, 0.85)', 
                backdropFilter: 'blur(12px)',
                borderBottom: '1px solid rgba(0, 0, 0, 0.08)',
                position: 'relative',
                zIndex: 10
            }}>
                <NavBar 
                    utilisateur={userName} 
                    role={userRole} 
                    homeLink="/demandeur"
                    liens={[
                        { nom: "Accueil", path: "/demandeur", active: true },
                        { nom: "Nouveau Ticket", path: "/demandeur/nouveau" },
                        { nom: "Mes Réclamations", path: "/demandeur/suivi" }
                    ]}
                />
            </div>

            {/* Content Container */}
            <div style={{ 
                flex: 1, 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                padding: '40px 20px',
                position: 'relative',
                zIndex: 1
            }}>
                <div style={{ maxWidth: '800px', width: '100%' }}>
                    
                    {/* Header Section */}
                    <div style={{ 
                        textAlign: 'center', 
                        marginBottom: '50px',
                        animation: 'fadeInDown 0.8s ease-out'
                    }}>
                        <h1 style={{ 
                            fontSize: '42px', 
                            fontWeight: 800, 
                            color: '#111827', 
                            letterSpacing: '-0.03em', 
                            marginBottom: '16px',
                            animation: 'slideInDown 0.8s ease-out'
                        }}>
                            Comment pouvons-nous vous aider ?
                        </h1>
                        <p style={{ 
                            fontSize: '18px', 
                            color: '#4b5563', 
                            maxWidth: '500px', 
                            margin: '0 auto',
                            animation: 'fadeInUp 0.8s ease-out 0.2s both'
                        }}>
                            Signalez une panne ou suivez l'avancement de vos demandes en cours. L'équipe technique est à votre écoute.
                        </p>
                    </div>

                    {/* Cards Grid - Original Components Preserved */}
                    <div style={{ 
                        display: 'grid', 
                        gridTemplateColumns: 'repeat(2, 1fr)', 
                        gap: '24px'
                    }}>
                        {/* Card 1 - Déclarer un incident */}
                        <Link to="/demandeur/nouveau" style={{ textDecoration: 'none' }}>
                            <div style={{ 
                                background: '#ffffff', 
                                border: '1px solid #e5e7eb', 
                                borderRadius: '16px', 
                                padding: '32px', 
                                height: '100%', 
                                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', 
                                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                cursor: 'pointer',
                                position: 'relative',
                                overflow: 'hidden',
                                animation: 'fadeInLeft 0.8s ease-out 0.3s both'
                            }}
                                onMouseEnter={e => { 
                                    e.currentTarget.style.transform = 'translateY(-8px) scale(1.02)'; 
                                    e.currentTarget.style.boxShadow = '0 20px 40px -10px rgba(59, 130, 246, 0.2)'; 
                                    e.currentTarget.style.borderColor = '#3b82f6';
                                }}
                                onMouseLeave={e => { 
                                    e.currentTarget.style.transform = 'translateY(0) scale(1)'; 
                                    e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.05)';
                                    e.currentTarget.style.borderColor = '#e5e7eb';
                                }}
                            >
                                {/* Animated gradient background on hover */}
                                <div style={{
                                    position: 'absolute',
                                    top: 0,
                                    left: 0,
                                    right: 0,
                                    bottom: 0,
                                    background: 'radial-gradient(circle at 0% 0%, rgba(59, 130, 246, 0.1) 0%, transparent 50%)',
                                    opacity: 0,
                                    transition: 'opacity 0.3s ease',
                                    pointerEvents: 'none'
                                }} className="card-bg"></div>

                                <div style={{ 
                                    width: '48px', 
                                    height: '48px', 
                                    background: '#eff6ff', 
                                    borderRadius: '12px', 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    justifyContent: 'center', 
                                    color: '#2563eb', 
                                    marginBottom: '20px',
                                    position: 'relative',
                                    transition: 'all 0.3s ease',
                                    animation: 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite'
                                }}>
                                    <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14"/></svg>
                                </div>

                                <h3 style={{ 
                                    color: '#111827', 
                                    fontSize: '18px', 
                                    fontWeight: 600, 
                                    margin: '0 0 8px 0',
                                    position: 'relative'
                                }}>
                                    Déclarer un incident
                                </h3>
                                <p style={{ 
                                    color: '#6b7280', 
                                    fontSize: '14px', 
                                    margin: 0,
                                    position: 'relative'
                                }}>
                                    Un équipement est en panne ? Créez un ticket pour qu'un technicien intervienne.
                                </p>
                            </div>
                        </Link>

                        {/* Card 2 - Suivre mes tickets */}
                        <Link to="/demandeur/suivi" style={{ textDecoration: 'none' }}>
                            <div style={{ 
                                background: '#ffffff', 
                                border: '1px solid #e5e7eb', 
                                borderRadius: '16px', 
                                padding: '32px', 
                                height: '100%', 
                                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', 
                                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                cursor: 'pointer',
                                position: 'relative',
                                overflow: 'hidden',
                                animation: 'fadeInRight 0.8s ease-out 0.4s both'
                            }}
                                onMouseEnter={e => { 
                                    e.currentTarget.style.transform = 'translateY(-8px) scale(1.02)'; 
                                    e.currentTarget.style.boxShadow = '0 20px 40px -10px rgba(220, 38, 38, 0.2)'; 
                                    e.currentTarget.style.borderColor = '#dc2626';
                                }}
                                onMouseLeave={e => { 
                                    e.currentTarget.style.transform = 'translateY(0) scale(1)'; 
                                    e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.05)';
                                    e.currentTarget.style.borderColor = '#e5e7eb';
                                }}
                            >
                                {/* Animated gradient background on hover */}
                                <div style={{
                                    position: 'absolute',
                                    top: 0,
                                    left: 0,
                                    right: 0,
                                    bottom: 0,
                                    background: 'radial-gradient(circle at 0% 0%, rgba(220, 38, 38, 0.1) 0%, transparent 50%)',
                                    opacity: 0,
                                    transition: 'opacity 0.3s ease',
                                    pointerEvents: 'none'
                                }} className="card-bg"></div>

                                <div style={{ 
                                    width: '48px', 
                                    height: '48px', 
                                    background: '#fef2f2', 
                                    borderRadius: '12px', 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    justifyContent: 'center', 
                                    color: '#dc2626', 
                                    marginBottom: '20px',
                                    position: 'relative',
                                    transition: 'all 0.3s ease',
                                    animation: 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite 0.5s'
                                }}>
                                    <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                                </div>

                                <h3 style={{ 
                                    color: '#111827', 
                                    fontSize: '18px', 
                                    fontWeight: 600, 
                                    margin: '0 0 8px 0',
                                    position: 'relative'
                                }}>
                                    Suivre mes tickets
                                </h3>
                                <p style={{ 
                                    color: '#6b7280', 
                                    fontSize: '14px', 
                                    margin: 0,
                                    position: 'relative'
                                }}>
                                    Consultez l'état de vos demandes et lisez les rapports de clôture.
                                </p>
                            </div>
                        </Link>
                    </div>
                </div>
            </div>

            {/* Global Animations */}
            <style jsx>{`
                @keyframes float {
                    0%, 100% {
                        transform: translateY(0px) translateX(0px) scale(1);
                    }
                    25% {
                        transform: translateY(-30px) translateX(15px) scale(1.05);
                    }
                    50% {
                        transform: translateY(-60px) translateX(0px) scale(1);
                    }
                    75% {
                        transform: translateY(-30px) translateX(-15px) scale(1.05);
                    }
                }

                @keyframes gradientFlow {
                    0% {
                        background: linear-gradient(45deg, 
                            rgba(226, 232, 240, 0.5) 0%,
                            rgba(248, 250, 252, 0.3) 25%,
                            rgba(241, 245, 249, 0.5) 50%,
                            rgba(248, 250, 252, 0.3) 75%,
                            rgba(226, 232, 240, 0.5) 100%
                        );
                    }
                    50% {
                        background: linear-gradient(45deg, 
                            rgba(241, 245, 249, 0.5) 0%,
                            rgba(226, 232, 240, 0.3) 25%,
                            rgba(248, 250, 252, 0.5) 50%,
                            rgba(226, 232, 240, 0.3) 75%,
                            rgba(241, 245, 249, 0.5) 100%
                        );
                    }
                    100% {
                        background: linear-gradient(45deg, 
                            rgba(226, 232, 240, 0.5) 0%,
                            rgba(248, 250, 252, 0.3) 25%,
                            rgba(241, 245, 249, 0.5) 50%,
                            rgba(248, 250, 252, 0.3) 75%,
                            rgba(226, 232, 240, 0.5) 100%
                        );
                    }
                }

                @keyframes particleFlow {
                    0% {
                        background-position: 0px 0px;
                    }
                    100% {
                        background-position: 200px 200px;
                    }
                }

                @keyframes shimmer {
                    0%, 100% {
                        opacity: 0.3;
                    }
                    50% {
                        opacity: 0.6;
                    }
                }

                @keyframes fadeInDown {
                    from {
                        opacity: 0;
                        transform: translateY(-30px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                @keyframes slideInDown {
                    from {
                        opacity: 0;
                        transform: translateY(-20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                @keyframes fadeInUp {
                    from {
                        opacity: 0;
                        transform: translateY(30px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                @keyframes fadeInLeft {
                    from {
                        opacity: 0;
                        transform: translateX(-30px);
                    }
                    to {
                        opacity: 1;
                        transform: translateX(0);
                    }
                }

                @keyframes fadeInRight {
                    from {
                        opacity: 0;
                        transform: translateX(30px);
                    }
                    to {
                        opacity: 1;
                        transform: translateX(0);
                    }
                }

                @keyframes pulse {
                    0%, 100% {
                        transform: scale(1);
                    }
                    50% {
                        transform: scale(1.1);
                    }
                }
            `}</style>
        </div>
    );
}