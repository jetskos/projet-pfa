import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import CircularGallery from '../components/CircularGallery';

export default function Login() {
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [erreur, setErreur] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Configuration des éléments pour la galerie WebGL avec des images IT/Tech
  const galleryItems = [
    {
      image: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80',
      text: 'Assistance & Suivi',
    },
    {
      image: 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&w=800&q=80',
      text: 'Supervision & Équipes',
    },
    {
      image: 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=800&q=80',
      text: ' Interventions Terrain',
    },
  ];

  const handleLogin = async (e) => {
    e.preventDefault();
    setErreur('');
    setLoading(true);
    try {
      localStorage.clear();
      const response = await api.post('/auth/login', { email, motDePasse });
      
      // Récupération du token (gère si l'API renvoie { token: "..." } ou juste le string du token)
      const token = response.data.token || response.data;
      
      // Décryptage du payload JWT
      const payload = JSON.parse(atob(token.split('.')[1]));
      
      // Extraction Intelligente du Nom (Backend Data > JWT Payload > Valeur par défaut)
      const prenom = response.data.prenom || payload.prenom || '';
      const nom = response.data.nom || payload.nom || '';
      const userName = (prenom || nom) ? `${prenom} ${nom}`.trim() : 'Utilisateur';
      
      // Extraction des autres informations
      const userId = response.data.idUtilisateur || response.data.id || payload.id;
      const tokenRole = (response.data.role || payload.role || '').toUpperCase();
      
      let displayRole = "Utilisateur";
      if (tokenRole.includes('RESPONSABLE')) displayRole = "Responsable Maintenance";
      else if (tokenRole.includes('TECHNICIEN')) displayRole = "Technicien Support";
      else if (tokenRole.includes('DEMANDEUR')) displayRole = "Demandeur";
      else if (tokenRole.includes('ADMINISTRATEUR')) displayRole = "Administrateur";

      // Sauvegarde dans le navigateur
      localStorage.setItem('jwt_token', token);
      localStorage.setItem('user_id', userId);
      localStorage.setItem('user_name', userName);
      localStorage.setItem('user_role', displayRole);

      // Redirection selon le rôle
      if (tokenRole.includes('DEMANDEUR')) navigate('/demandeur');
      else if (tokenRole.includes('RESPONSABLE')) navigate('/responsable');
      else if (tokenRole.includes('TECHNICIEN')) navigate('/technicien');
      else if (tokenRole.includes('ADMINISTRATEUR')) navigate('/admin');
      else navigate('/login');
      
    } catch {
      setErreur('Email ou mot de passe incorrect.');
    } finally {
      setLoading(false);
    }
  };

  return (
    // CONTENEUR PRINCIPAL : Force le Flexbox directement en JS (Incassable)
    <div style={{ display: 'flex', height: '100vh', width: '100vw', backgroundColor: '#f5f5f3', overflow: 'hidden', fontFamily: "'Inter', system-ui, sans-serif" }}>
      
      <style>{`
        /* Styles ultra-ciblés pour les inputs et boutons, isolés du reste de l'app */
        .login-input {
          width: 100%; padding: 11px 14px 11px 40px;
          background: #fff; border: 1.5px solid #e4e4e0;
          border-radius: 10px; font-size: 13px; color: #111110;
          outline: none; transition: border-color 0.2s, box-shadow 0.2s;
        }
        .login-input::placeholder { color: #c0c0bc; }
        .login-input:focus { border-color: #2563eb !important; box-shadow: 0 0 0 3px rgba(37,99,235,0.1) !important; }
        .login-input:focus ~ .login-ico { color: #2563eb !important; }
        
        .login-btn {
          width: 100%; padding: 13px; margin-top: 20px;
          background: #111110; border: none; border-radius: 10px;
          color: #fff; font-size: 13px; font-weight: 500;
          cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px;
          transition: background 0.2s, transform 0.1s;
        }
        .login-btn:hover { background: #2563eb !important; }
        .login-btn:active { transform: scale(0.98); }
        .login-btn:disabled { opacity: 0.7; cursor: not-allowed; }

        @keyframes dot-pulse { 0%,100%{opacity:1} 50%{opacity:0.35} }
        
        .left-grid {
          position: absolute; inset: 0; pointer-events: none;
          background-image: linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
          background-size: 32px 32px;
        }
      `}</style>

      {/* ── Panneau de Gauche (Mode Sombre) ── */}
      <div style={{ flex: '0 0 44%', minWidth: '450px', backgroundColor: '#111110', position: 'relative', display: 'flex', flexDirection: 'column', padding: '50px' }}>
        <div className="left-grid" />

        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', position: 'relative', zIndex: 1 }}>
          <div style={{ width: '32px', height: '32px', background: '#2563eb', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="16" height="16" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" viewBox="0 0 16 16">
              <rect x="2" y="2" width="5" height="5" rx="1"/><rect x="9" y="2" width="5" height="5" rx="1"/>
              <rect x="2" y="9" width="5" height="5" rx="1"/><circle cx="11.5" cy="11.5" r="2.5"/>
            </svg>
          </div>
          <span style={{ fontSize: '14px', fontWeight: 600, color: '#fff', letterSpacing: '-0.01em' }}>PortailTechnique</span>
        </div>

        {/* Textes */}
        <div style={{ position: 'relative', zIndex: 1, marginTop: '40px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(37,99,235,0.18)', border: '1px solid rgba(37,99,235,0.35)', borderRadius: '20px', padding: '4px 12px', marginBottom: '18px' }}>
            <div style={{ width: '6px', height: '6px', background: '#3b82f6', borderRadius: '50%', animation: 'dot-pulse 2s infinite' }} />
            <span style={{ fontSize: '11px', color: '#93c5fd', fontWeight: 500, letterSpacing: '0.04em' }}>Plateforme de maintenance</span>
          </div>
          <h1 style={{ fontSize: '32px', fontWeight: 600, color: '#fff', lineHeight: 1.2, letterSpacing: '-0.03em', margin: '0 0 12px 0' }}>
            Gérez vos<br />interventions<br />efficacement
          </h1>
          <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.45)', lineHeight: 1.6, maxWidth: '280px', margin: 0 }}>
            Un seul espace pour demandeurs, responsables et techniciens.
          </p>
        </div>

        {/* ── Galerie Circulaire WebGL ── */}
        <div style={{ height: '400px', width: '100%', position: 'relative', zIndex: 1, marginTop: 'auto', marginBottom: '-50px' }}>
          <CircularGallery 
            items={galleryItems}
            bend={1} 
            textColor="#ffffff" 
            borderRadius={0.05} 
            scrollSpeed={2} 
            scrollEase={0.05} 
          />
        </div>
      </div>

      {/* ── Panneau de Droite (Formulaire Clair) ── */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f5f5f3' }}>
        <div style={{ width: '100%', maxWidth: '340px' }}>

          <p style={{ fontSize: '11px', fontWeight: 600, color: '#2563eb', letterSpacing: '0.06em', textTransform: 'uppercase', margin: '0 0 8px 0' }}>
            Connexion
          </p>
          <h2 style={{ fontSize: '28px', fontWeight: 700, color: '#111110', letterSpacing: '-0.03em', margin: '0 0 8px 0' }}>
            Bon retour
          </h2>
          <p style={{ fontSize: '14px', color: '#888880', margin: '0 0 32px 0' }}>
            Entrez vos identifiants pour accéder à votre espace.
          </p>

          {erreur && (
            <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', padding: '12px 14px', fontSize: '13px', color: '#b91c1c', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              {erreur}
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#444440', marginBottom: '8px' }}>Email professionnel</label>
              <div style={{ position: 'relative' }}>
                <input className="login-input" type="email" placeholder="nom@emsi.ma" value={email} onChange={e => setEmail(e.target.value)} required />
                <svg className="login-ico" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#c0c0bc', transition: '0.2s', pointerEvents: 'none' }} width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
                </svg>
              </div>
            </div>

            <div style={{ marginBottom: '8px' }}>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#444440', marginBottom: '8px' }}>Mot de passe</label>
              <div style={{ position: 'relative' }}>
                <input className="login-input" type="password" placeholder="••••••••" value={motDePasse} onChange={e => setMotDePasse(e.target.value)} required />
                <svg className="login-ico" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#c0c0bc', transition: '0.2s', pointerEvents: 'none' }} width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
              </div>
            </div>

            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? 'Connexion…' : 'Se connecter'}
              {!loading && (
                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12,5 19,12 12,19"/>
                </svg>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}