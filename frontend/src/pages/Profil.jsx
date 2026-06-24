import React, { useState, useEffect } from 'react';
import api from '../services/api';
import NavBar from '../components/NavBar';
import ToastAlert from '../components/ToastAlert';

export default function Profil() {
    const [profil, setProfil] = useState(null);
    const [loading, setLoading] = useState(true);
    
    const [ancienMdp, setAncienMdp] = useState('');
    const [nouveauMdp, setNouveauMdp] = useState('');
    const [confirmationMdp, setConfirmationMdp] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const [toastMessage, setToastMessage] = useState('');
    const [erreur, setErreur] = useState('');

    const userId = localStorage.getItem('user_id');
    const userName = localStorage.getItem('user_name') || 'Utilisateur';
    const userRole = localStorage.getItem('user_role') || 'Employé';

    // Gestion du menu dynamique comme pour la page des Notifications
    let navLinks = [];
    let homeLink = "/";

    if (userRole.includes('Administrateur') || userRole.includes('Système')) {
        homeLink = "/admin";
        navLinks = [{ nom: "Vue d'ensemble", path: "/admin" }, { nom: "Comptes & Accès", path: "/admin/utilisateurs" }, { nom: "Configuration", path: "/admin/systeme" }];
    } else if (userRole.includes('Responsable') || userRole.includes('Supervision')) {
        homeLink = "/responsable";
        navLinks = [{ nom: "Accueil", path: "/responsable" }, { nom: "Supervision", path: "/responsable/supervision" }, { nom: "Parc Informatique", path: "/responsable/parc" }, { nom: "Préventif", path: "/responsable/preventif" }, { nom: "Rapports", path: "/responsable/rapports" }];
    } else if (userRole.includes('Technicien') || userRole.includes('Support')) {
        homeLink = "/technicien";
        navLinks = [{ nom: "Accueil", path: "/technicien" }, { nom: "Mes Missions", path: "/technicien/missions" }, { nom: "Calendrier", path: "/technicien/calendrier" }, { nom: "Inventaire", path: "/technicien/inventaire" }];
    } else {
        homeLink = "/demandeur";
        navLinks = [{ nom: "Accueil", path: "/demandeur" }, { nom: "Nouveau Ticket", path: "/demandeur/nouveau" }, { nom: "Mes Réclamations", path: "/demandeur/suivi" }];
    }

    useEffect(() => {
        const fetchProfil = async () => {
            try {
                const res = await api.get(`/utilisateurs/profil/${userId}`);
                setProfil(res.data);
            } catch (error) {
                console.error("Erreur chargement profil:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchProfil();
    }, [userId]);

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        setErreur('');
        
        if (nouveauMdp !== confirmationMdp) {
            setErreur("Les nouveaux mots de passe ne correspondent pas.");
            return;
        }

        setIsSubmitting(true);
        try {
            await api.put(`/utilisateurs/profil/${userId}/mot-de-passe`, {
                ancienMdp,
                nouveauMdp
            });
            setToastMessage("Mot de passe mis à jour avec succès.");
            setAncienMdp(''); setNouveauMdp(''); setConfirmationMdp('');
            setTimeout(() => setToastMessage(''), 4000);
        } catch (error) {
            setErreur(error.response?.data || "L'ancien mot de passe est incorrect.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const getInitials = (name) => {
        if (!name) return "U";
        return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
    };

    return (
        <div style={{ minHeight: '100vh', background: '#fafafa', fontFamily: "'Inter', system-ui, sans-serif" }}>
            <NavBar utilisateur={userName} role={userRole} homeLink={homeLink} liens={navLinks} />

            <div style={{ maxWidth: '800px', margin: '0 auto', padding: '40px 20px' }}>
                <ToastAlert message={toastMessage} type="success" />

                <div style={{ marginBottom: '32px' }}>
                    <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#111827', margin: '0 0 8px 0' }}>Mon Profil</h1>
                    <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>Gérez vos informations et consultez votre activité.</p>
                </div>

                {loading ? (
                    <div style={{ padding: '40px', textAlign: 'center', color: '#6b7280' }}>Chargement du profil...</div>
                ) : (
                    <div style={{ display: 'grid', gap: '24px' }}>
                        
                        {/* Bloc 1 : Infos Générales & Statistiques */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                            <div style={{ background: '#fff', borderRadius: '8px', border: '1px solid #e5e7eb', padding: '32px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                                <div style={{ width: '80px', height: '80px', background: '#eff6ff', color: '#2563eb', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', fontWeight: 700, marginBottom: '16px' }}>
                                    {getInitials(profil?.nom + " " + profil?.prenom)}
                                </div>
                                <h2 style={{ fontSize: '20px', fontWeight: 600, color: '#111827', margin: '0 0 4px 0' }}>{profil?.prenom} {profil?.nom}</h2>
                                <p style={{ fontSize: '14px', color: '#6b7280', margin: '0 0 12px 0' }}>{profil?.email}</p>
                                <div style={{ background: '#f3f4f6', padding: '6px 16px', borderRadius: '20px', fontSize: '12px', fontWeight: 600, color: '#4b5563', textTransform: 'uppercase' }}>
                                    {profil?.role} • {profil?.infoSupplementaire}
                                </div>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                                <div style={{ background: '#fff', borderRadius: '8px', border: '1px solid #e5e7eb', padding: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <div>
                                        <div style={{ fontSize: '12px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', marginBottom: '4px' }}>{profil?.stat1Label}</div>
                                        <div style={{ fontSize: '32px', fontWeight: 800, color: '#111827' }}>{profil?.stat1Value}</div>
                                    </div>
                                    <div style={{ width: '48px', height: '48px', background: '#f0fdf4', color: '#166534', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                                    </div>
                                </div>
                                <div style={{ background: '#fff', borderRadius: '8px', border: '1px solid #e5e7eb', padding: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <div>
                                        <div style={{ fontSize: '12px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', marginBottom: '4px' }}>{profil?.stat2Label}</div>
                                        <div style={{ fontSize: '32px', fontWeight: 800, color: '#111827' }}>{profil?.stat2Value}</div>
                                    </div>
                                    <div style={{ width: '48px', height: '48px', background: '#fffbeb', color: '#b45309', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Bloc 2 : Sécurité (Mot de passe) */}
                        <div style={{ background: '#fff', borderRadius: '8px', border: '1px solid #e5e7eb', padding: '32px' }}>
                            <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#111827', marginBottom: '24px' }}>Changer de mot de passe</h3>
                            
                            {erreur && (
                                <div style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', padding: '12px', borderRadius: '6px', fontSize: '13px', marginBottom: '20px' }}>
                                    {erreur}
                                </div>
                            )}

                            <form onSubmit={handlePasswordChange}>
                                <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: '#374151', marginBottom: '8px' }}>Ancien mot de passe</label>
                                    <input type="password" required value={ancienMdp} onChange={e => setAncienMdp(e.target.value)} style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', background: '#f9fafb' }} />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: '#374151', marginBottom: '8px' }}>Nouveau mot de passe</label>
                                        <input type="password" required value={nouveauMdp} onChange={e => setNouveauMdp(e.target.value)} style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', background: '#f9fafb' }} />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, color: '#374151', marginBottom: '8px' }}>Confirmer le nouveau mot de passe</label>
                                        <input type="password" required value={confirmationMdp} onChange={e => setConfirmationMdp(e.target.value)} style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', background: '#f9fafb' }} />
                                    </div>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                    <button type="submit" disabled={isSubmitting} style={{ background: '#111827', color: '#fff', border: 'none', padding: '10px 24px', borderRadius: '6px', fontSize: '14px', fontWeight: 500, cursor: isSubmitting ? 'not-allowed' : 'pointer', opacity: isSubmitting ? 0.7 : 1 }}>
                                        {isSubmitting ? 'Mise à jour...' : 'Mettre à jour la sécurité'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}