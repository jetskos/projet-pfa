import React, { useState, useEffect } from 'react';
import api from '../services/api';
import NavBar from '../components/NavBar';
import ToastAlert from '../components/ToastAlert';

export default function GestionUtilisateurs() {
    const [utilisateurs, setUtilisateurs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [recherche, setRecherche] = useState('');
    const [toastMessage, setToastMessage] = useState('');
    
    // Modal & CRUD States
    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [currentId, setCurrentId] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const [formData, setFormData] = useState({
        nom: '', prenom: '', email: '', motDePasse: '', role: 'DEMANDEUR', specialite: '', departement: ''
    });

    const userName = localStorage.getItem('user_name') || 'Administrateur';
    const userRole = localStorage.getItem('user_role') || 'Supervision Système';

    const fetchUtilisateurs = async () => {
        try {
            const response = await api.get('/utilisateurs/tous');
            // Sécurité anti-crash : on s'assure d'avoir toujours un tableau
            setUtilisateurs(response.data || []);
        } catch (error) {
            console.error("Erreur de chargement:", error);
            setUtilisateurs([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUtilisateurs();
    }, []);

    const utilsFiltres = utilisateurs.filter(u => {
        const terme = recherche.toLowerCase();
        return (u.nom || '').toLowerCase().includes(terme) || 
               (u.email || '').toLowerCase().includes(terme) ||
               (u.role || '').toLowerCase().includes(terme);
    });

    const handleOpenModal = (user = null) => {
        if (user) {
            setIsEditing(true);
            setCurrentId(user.idUtilisateur);
            setFormData({
                nom: user.nom || '',
                prenom: user.prenom || '',
                email: user.email || '',
                motDePasse: '', // Ignoré lors de l'édition
                role: user.role || 'DEMANDEUR',
                specialite: user.specialite || '',
                departement: user.departement || ''
            });
        } else {
            setIsEditing(false);
            setCurrentId(null);
            setFormData({ nom: '', prenom: '', email: '', motDePasse: '', role: 'DEMANDEUR', specialite: '', departement: '' });
        }
        setShowModal(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            if (isEditing) {
                // Lors de l'édition, le backend devra ignorer le champ motDePasse s'il est vide
                await api.put(`/utilisateurs/${currentId}`, formData);
                setToastMessage("Le profil a été mis à jour avec succès.");
            } else {
                await api.post('/utilisateurs/creer', formData);
                setToastMessage("Le nouveau compte a été créé.");
            }
            fetchUtilisateurs();
            setShowModal(false);
            setTimeout(() => setToastMessage(''), 4000);
        } catch (error) {
            console.error("Erreur de sauvegarde:", error);
            alert("Erreur lors de l'opération sur le compte. Vérifiez le backend.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Êtes-vous sûr de vouloir révoquer ce compte ?")) {
            try {
                await api.delete(`/utilisateurs/${id}`);
                fetchUtilisateurs();
                setToastMessage("Compte révoqué avec succès.");
                setTimeout(() => setToastMessage(''), 4000);
            } catch (error) {
                console.error("Erreur de suppression:", error);
                alert("Impossible de supprimer cet utilisateur (il est probablement lié à un historique d'interventions).");
            }
        }
    };

    const getRoleBadge = (role) => {
        if (role === 'ADMINISTRATEUR') return <span style={{ background: '#f3e8ff', color: '#7e22ce', padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 600 }}>ADMIN</span>;
        if (role === 'RESPONSABLE') return <span style={{ background: '#fef3c7', color: '#b45309', padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 600 }}>SUPERVISEUR</span>;
        if (role === 'TECHNICIEN') return <span style={{ background: '#eff6ff', color: '#1d4ed8', padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 600 }}>TECHNICIEN</span>;
        return <span style={{ background: '#f3f4f6', color: '#4b5563', padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 600 }}>EMPLOYÉ</span>;
    };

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
                <ToastAlert message={toastMessage} type="success" />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '32px' }}>
                    <div>
                        <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#111827', margin: '0 0 8px 0' }}>Gouvernance des Identités</h1>
                        <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>Gestion des employés, techniciens et responsables.</p>
                    </div>
                    <button onClick={() => handleOpenModal()} style={{ background: '#111827', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '6px', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}>
                        + Créer un compte
                    </button>
                </div>

                <div style={{ background: '#ffffff', borderRadius: '8px', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
                    <div style={{ padding: '16px 24px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#111827', margin: 0 }}>Annuaire de l'organisation</h2>
                        <input 
                            type="text" placeholder="Recherche par nom, email..." value={recherche} onChange={(e) => setRecherche(e.target.value)}
                            style={{ padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '13px', width: '250px', outline: 'none' }}
                        />
                    </div>
                    
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                                <th style={{ padding: '12px 24px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Identité</th>
                                <th style={{ padding: '12px 24px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Email de contact</th>
                                <th style={{ padding: '12px 24px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Rôle d'accès</th>
                                <th style={{ padding: '12px 24px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Spécialité / Dpt</th>
                                <th style={{ padding: '12px 24px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="5" style={{ padding: '32px', textAlign: 'center', color: '#6b7280', fontSize: '14px' }}>Chargement de l'annuaire...</td></tr>
                            ) : utilsFiltres.length === 0 ? (
                                <tr><td colSpan="5" style={{ padding: '32px', textAlign: 'center', color: '#6b7280', fontSize: '14px' }}>Aucun utilisateur trouvé.</td></tr>
                            ) : utilsFiltres.map((u) => (
                                <tr key={u.idUtilisateur} style={{ borderBottom: '1px solid #f3f4f6' }}>
                                    <td style={{ padding: '16px 24px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{ width: '32px', height: '32px', background: '#f3f4f6', color: '#4b5563', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 600 }}>
                                                {u.nom ? (u.nom.substring(0, 1) + (u.prenom ? u.prenom.substring(0, 1) : '')).toUpperCase() : 'U'}
                                            </div>
                                            <span style={{ fontSize: '13px', fontWeight: 600, color: '#111827' }}>{u.nom} {u.prenom}</span>
                                        </div>
                                    </td>
                                    <td style={{ padding: '16px 24px', fontSize: '13px', color: '#4b5563' }}>{u.email}</td>
                                    <td style={{ padding: '16px 24px' }}>{getRoleBadge(u.role)}</td>
                                    <td style={{ padding: '16px 24px', fontSize: '13px', color: '#6b7280' }}>{u.specialite || u.departement || '-'}</td>
                                    <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                                        <button onClick={() => handleOpenModal(u)} style={{ background: '#f3f4f6', color: '#4b5563', border: '1px solid #e5e7eb', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 500, cursor: 'pointer', marginRight: '8px' }}>Éditer</button>
                                        <button onClick={() => handleDelete(u.idUtilisateur)} style={{ background: 'transparent', color: '#dc2626', border: '1px solid #fca5a5', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 500, cursor: 'pointer' }}>Révoquer</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modale Fonctionnelle d'édition/création */}
            {showModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(17, 24, 39, 0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1050 }}>
                    <div style={{ background: '#fff', width: '500px', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}>
                        <div style={{ padding: '20px 24px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#111827', color: '#fff' }}>
                            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600 }}>{isEditing ? 'Éditer le profil' : 'Ouvrir un nouvel accès'}</h3>
                            <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: '#9ca3af', fontSize: '20px', cursor: 'pointer' }}>×</button>
                        </div>
                        <div style={{ padding: '24px' }}>
                            <form onSubmit={handleSave}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>Nom</label>
                                        <input type="text" style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', outline: 'none' }} value={formData.nom} onChange={e => setFormData({...formData, nom: e.target.value})} required />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>Prénom</label>
                                        <input type="text" style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', outline: 'none' }} value={formData.prenom} onChange={e => setFormData({...formData, prenom: e.target.value})} required />
                                    </div>
                                </div>
                                
                                <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>Adresse Email</label>
                                    <input type="email" style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', outline: 'none' }} value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} required />
                                </div>

                                {/* LOGIQUE SÉCURITÉ : Le mot de passe n'apparaît que pour la création */}
                                {!isEditing && (
                                    <div style={{ marginBottom: '16px' }}>
                                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>Mot de passe initial</label>
                                        <input 
                                            type="text" 
                                            style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', outline: 'none' }} 
                                            value={formData.motDePasse} 
                                            onChange={e => setFormData({...formData, motDePasse: e.target.value})} 
                                            placeholder="Sera crypté par le système" 
                                            required 
                                        />
                                    </div>
                                )}

                                <div style={{ marginBottom: '24px' }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>Rôle Métier</label>
                                    <select style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', outline: 'none' }} value={formData.role} onChange={e => setFormData({...formData, role: e.target.value, specialite: '', departement: ''})}>
                                        <option value="DEMANDEUR">Demandeur (Employé)</option>
                                        <option value="TECHNICIEN">Technicien Support</option>
                                        <option value="RESPONSABLE">Responsable Maintenance</option>
                                        <option value="ADMINISTRATEUR">Administrateur Système</option>
                                    </select>
                                </div>

                                {/* Polymorphisme : Champs spécifiques au rôle */}
                                {formData.role === 'TECHNICIEN' && (
                                    <div style={{ marginBottom: '24px', padding: '16px', background: '#eff6ff', borderRadius: '8px', border: '1px solid #bfdbfe' }}>
                                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#1d4ed8', marginBottom: '8px' }}>Spécialité Technique</label>
                                        <select style={{ width: '100%', padding: '10px 12px', border: '1px solid #bfdbfe', borderRadius: '6px', fontSize: '14px', outline: 'none' }} value={formData.specialite} onChange={e => setFormData({...formData, specialite: e.target.value})} required>
                                            <option value="">Sélectionner une spécialité...</option>
                                            <option value="SERVEUR">SERVEUR</option>
                                            <option value="RESEAU">RESEAU</option>
                                            <option value="CLIMATISATION">CLIMATISATION</option>
                                            <option value="Généraliste">Généraliste</option>
                                        </select>
                                    </div>
                                )}
                                {formData.role === 'DEMANDEUR' && (
                                    <div style={{ marginBottom: '24px', padding: '16px', background: '#f9fafb', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
                                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#4b5563', marginBottom: '8px' }}>Département d'attache</label>
                                        <input type="text" style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', outline: 'none' }} value={formData.departement} onChange={e => setFormData({...formData, departement: e.target.value})} placeholder="Ex: Ressources Humaines" required />
                                    </div>
                                )}

                                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', paddingTop: '16px', borderTop: '1px solid #e5e7eb' }}>
                                    <button type="button" onClick={() => setShowModal(false)} style={{ padding: '10px 16px', border: '1px solid #d1d5db', background: '#fff', borderRadius: '6px', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}>Annuler</button>
                                    <button type="submit" disabled={isSubmitting} style={{ padding: '10px 16px', border: 'none', background: '#2563eb', color: '#fff', borderRadius: '6px', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}>
                                        {isSubmitting ? 'Enregistrement...' : 'Confirmer'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}