import React, { useState, useEffect } from 'react';
import api from '../services/api';
import NavBar from '../components/NavBar';
import ToastAlert from '../components/ToastAlert';

export default function InventaireTechnicien() {
    const [pieces, setPieces] = useState([]);
    const [loading, setLoading] = useState(true);
    const [recherche, setRecherche] = useState('');

    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [currentPieceId, setCurrentPieceId] = useState(null);
    const [formData, setFormData] = useState({ nom: '', reference: '', quantiteEnStock: 0 });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [toastMessage, setToastMessage] = useState('');

    const userName = localStorage.getItem('user_name') || 'Technicien';
    const userRole = localStorage.getItem('user_role') || 'Support Technique';

    const fetchPieces = async () => {
        try {
            const response = await api.get('/pieces');
            setPieces(response.data);
        } catch (error) {
            console.error("Erreur inventaire:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPieces();
    }, []);

    const piecesFiltrees = pieces.filter(p => {
        const terme = recherche.toLowerCase();
        return (p.nom || '').toLowerCase().includes(terme) || 
               (p.reference || '').toLowerCase().includes(terme);
    });

    const handleOpenModal = (piece = null) => {
        if (piece) {
            setIsEditing(true);
            setCurrentPieceId(piece.idPiece);
            setFormData({ nom: piece.nom, reference: piece.reference, quantiteEnStock: piece.quantiteEnStock });
        } else {
            setIsEditing(false);
            setCurrentPieceId(null);
            setFormData({ nom: '', reference: '', quantiteEnStock: 0 });
        }
        setShowModal(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            if (isEditing) {
                await api.put(`/pieces/${currentPieceId}`, formData);
                setToastMessage("Référence mise à jour.");
            } else {
                await api.post('/pieces', formData);
                setToastMessage("Nouvelle référence ajoutée au catalogue.");
            }
            fetchPieces();
            setShowModal(false);
            setTimeout(() => setToastMessage(''), 4000);
        } catch (error) {
            console.error("Erreur enregistrement:", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Confirmez-vous la suppression de cette référence ?")) {
            try {
                await api.delete(`/pieces/${id}`);
                fetchPieces();
            } catch (error) {
                console.error("Erreur suppression:", error);
                alert("Erreur technique : Pièce liée à un historique d'intervention.");
            }
        }
    };

    return (
        <div style={{ minHeight: '100vh', background: '#fafafa', fontFamily: "'Inter', system-ui, sans-serif" }}>
            <NavBar 
                utilisateur={userName} role={userRole} homeLink="/technicien"
                liens={[
                    { nom: "Mes missions", path: "/technicien" },
                    { nom: "Calendrier", path: "/technicien/calendrier" },
                    { nom: "Inventaire Magasin", path: "/technicien/inventaire" }
                ]}
            />

            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
                <ToastAlert message={toastMessage} type="success" />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '32px' }}>
                    <div>
                        <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#111827', margin: '0 0 8px 0' }}>Magasin Central</h1>
                        <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>Gestion du catalogue des pièces et approvisionnements.</p>
                    </div>
                    <button onClick={() => handleOpenModal()} style={{ background: '#111827', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '6px', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}>
                        Enregistrer une référence
                    </button>
                </div>

                <div style={{ background: '#ffffff', borderRadius: '8px', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
                    <div style={{ padding: '16px 24px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#111827', margin: 0 }}>Catalogue des pièces</h2>
                        <input type="text" placeholder="Recherche par référence ou nom..." value={recherche} onChange={(e) => setRecherche(e.target.value)} style={{ padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '13px', width: '250px', outline: 'none' }} />
                    </div>
                    
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                                <th style={{ padding: '12px 24px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Référence</th>
                                <th style={{ padding: '12px 24px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Désignation</th>
                                <th style={{ padding: '12px 24px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Volume en stock</th>
                                <th style={{ padding: '12px 24px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="4" style={{ padding: '32px', textAlign: 'center', color: '#6b7280', fontSize: '14px' }}>Chargement des données...</td></tr>
                            ) : piecesFiltrees.map(piece => (
                                <tr key={piece.idPiece} style={{ borderBottom: '1px solid #f3f4f6' }}>
                                    <td style={{ padding: '16px 24px', fontSize: '13px', fontWeight: 600, color: '#111827' }}>{piece.reference}</td>
                                    <td style={{ padding: '16px 24px', fontSize: '13px', color: '#374151' }}>{piece.nom}</td>
                                    <td style={{ padding: '16px 24px' }}>
                                        <span style={{ 
                                            background: piece.quantiteEnStock > 5 ? '#f0fdf4' : '#fef2f2', 
                                            color: piece.quantiteEnStock > 5 ? '#166534' : '#dc2626', 
                                            padding: '4px 10px', borderRadius: '6px', fontSize: '12px', fontWeight: 600 
                                        }}>
                                            {piece.quantiteEnStock} Unité(s)
                                        </span>
                                    </td>
                                    <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                                        <button onClick={() => handleOpenModal(piece)} style={{ background: '#f3f4f6', color: '#4b5563', border: '1px solid #e5e7eb', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 500, cursor: 'pointer', marginRight: '8px' }}>Modifier</button>
                                        <button onClick={() => handleDelete(piece.idPiece)} style={{ background: 'transparent', color: '#dc2626', border: '1px solid #fca5a5', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 500, cursor: 'pointer' }}>Retirer</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modale d'édition */}
            {showModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(17, 24, 39, 0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1050 }}>
                    <div style={{ background: '#fff', width: '450px', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}>
                        <div style={{ padding: '20px 24px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: '#111827' }}>{isEditing ? 'Édition de référence' : 'Nouvelle nomenclature'}</h3>
                            <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#6b7280' }}>×</button>
                        </div>
                        <div style={{ padding: '24px' }}>
                            <form onSubmit={handleSave}>
                                <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>Numéro de série / Référence</label>
                                    <input type="text" style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', outline: 'none' }} value={formData.reference} onChange={e => setFormData({...formData, reference: e.target.value})} required />
                                </div>
                                <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>Désignation technique</label>
                                    <input type="text" style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', outline: 'none' }} value={formData.nom} onChange={e => setFormData({...formData, nom: e.target.value})} required />
                                </div>
                                <div style={{ marginBottom: '24px' }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>Volume d'approvisionnement</label>
                                    <input type="number" style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', outline: 'none' }} value={formData.quantiteEnStock} onChange={e => setFormData({...formData, quantiteEnStock: e.target.value})} min="0" required />
                                </div>
                                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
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