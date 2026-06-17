import React from 'react';
import NavBar from '../components/NavBar';

export default function ParametresSysteme() {
    const userName = localStorage.getItem('user_name') || 'Administrateur';
    const userRole = localStorage.getItem('user_role') || 'Supervision Système';

    return (
        <div style={{ minHeight: '100vh', background: '#fafafa', fontFamily: "'Inter', system-ui, sans-serif" }}>
            <NavBar 
                utilisateur={userName} role={userRole} homeLink="/admin"
                liens={[
                    { nom: "Vue d'ensemble", path: "/admin" },
                    { nom: "Comptes & Accès", path: "/admin/utilisateurs" },
                    { nom: "Configuration", path: "/admin/systeme" }
                ]}
            />

            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
                <div style={{ marginBottom: '32px' }}>
                    <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#111827', margin: '0 0 8px 0' }}>Paramètres de l'environnement</h1>
                    <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>Ajustement des règles métiers et du moteur algorithmique.</p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px' }}>
                    {/* Colonne 1 : Smart Dispatch */}
                    <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px', overflow: 'hidden' }}>
                        <div style={{ padding: '16px 24px', borderBottom: '1px solid #e5e7eb' }}>
                            <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#111827', margin: 0 }}>Moteur "Smart Dispatch" (IA)</h2>
                        </div>
                        <div style={{ padding: '24px' }}>
                            <p style={{ fontSize: '13px', color: '#6b7280', marginBottom: '24px' }}>Ajustez les poids de l'algorithme de recommandation des techniciens.</p>
                            
                            <div style={{ marginBottom: '24px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13px', fontWeight: 600, color: '#374151' }}>
                                    <span>Pondération de la Spécialité</span>
                                    <span>60%</span>
                                </div>
                                <input type="range" min="0" max="100" defaultValue="60" disabled style={{ width: '100%' }} />
                            </div>
                            <div style={{ marginBottom: '32px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13px', fontWeight: 600, color: '#374151' }}>
                                    <span>Pénalité de surcharge</span>
                                    <span style={{ color: '#dc2626' }}>-10 pts / ticket</span>
                                </div>
                                <input type="range" min="0" max="20" defaultValue="10" disabled style={{ width: '100%' }} />
                            </div>
                            <button style={{ width: '100%', background: '#f3f4f6', color: '#9ca3af', border: '1px solid #e5e7eb', padding: '10px 16px', borderRadius: '6px', fontSize: '13px', fontWeight: 500, cursor: 'not-allowed' }}>
                                Sauvegarder les poids
                            </button>
                        </div>
                    </div>

                    {/* Colonne 2 : Catégories d'équipements */}
                    <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px', overflow: 'hidden' }}>
                        <div style={{ padding: '16px 24px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#111827', margin: 0 }}>Nomenclatures Autorisées</h2>
                            <button style={{ background: '#f3f4f6', color: '#4b5563', border: '1px solid #d1d5db', padding: '4px 12px', borderRadius: '4px', fontSize: '12px', fontWeight: 500 }}>Ajouter</button>
                        </div>
                        <div>
                            {['SERVEUR', 'RESEAU', 'CLIMATISATION'].map(cat => (
                                <div key={cat} style={{ padding: '16px 24px', borderBottom: '1px solid #f3f4f6', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '13px', fontWeight: 600, color: '#111827' }}>{cat}</span>
                                    <button style={{ background: 'none', border: 'none', color: '#dc2626', fontSize: '12px', cursor: 'pointer', padding: 0 }}>Retirer</button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}