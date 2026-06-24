import React, { useState, useEffect } from 'react';
import api from '../services/api';
import NavBar from '../components/NavBar';
import ToastAlert from '../components/ToastAlert';

/* ═══════════════════════════════════════════════════════════
   HELPER COMPONENTS
═══════════════════════════════════════════════════════════ */
function StockBadge({ quantite }) {
    if (quantite === 0) {
        return <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', background: '#FEF2F2', color: '#DC2626', borderRadius: '20px', fontSize: '12px', fontWeight: 600 }}><span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#EF4444' }}></span>Rupture</span>;
    }
    if (quantite <= 5) {
        return <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', background: '#FFFBEB', color: '#D97706', borderRadius: '20px', fontSize: '12px', fontWeight: 600 }}><span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#F59E0B' }}></span>Faible ({quantite})</span>;
    }
    return <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', background: '#F0FDF4', color: '#16A34A', borderRadius: '20px', fontSize: '12px', fontWeight: 600 }}><span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#22C55E' }}></span>En stock ({quantite})</span>;
}

/* ═══════════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════════ */
export default function InventaireTechnicien() {
    const [pieces, setPieces] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // Filtres
    const [recherche, setRecherche] = useState('');
    const [filterStock, setFilterStock] = useState('TOUS'); 

    // Modale et Formulaire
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
            const sorted = response.data.sort((a, b) => a.quantiteEnStock - b.quantiteEnStock);
            setPieces(sorted);
        } catch (error) {
            console.error("Erreur inventaire:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPieces();
    }, []);

    // ─── LOGIQUE DE FILTRAGE ───
    const piecesFiltrees = pieces.filter(p => {
        const terme = recherche.toLowerCase();
        const matchRecherche = (p.nom || '').toLowerCase().includes(terme) || (p.reference || '').toLowerCase().includes(terme);
        
        let matchStock = true;
        if (filterStock === 'EN_STOCK') matchStock = p.quantiteEnStock > 5;
        else if (filterStock === 'FAIBLE') matchStock = p.quantiteEnStock > 0 && p.quantiteEnStock <= 5;
        else if (filterStock === 'RUPTURE') matchStock = p.quantiteEnStock === 0;

        return matchRecherche && matchStock;
    });

    const stats = {
        total: pieces.length,
        rupture: pieces.filter(p => p.quantiteEnStock === 0).length,
        faible: pieces.filter(p => p.quantiteEnStock > 0 && p.quantiteEnStock <= 5).length
    };

    const handleOpenModal = (piece = null) => {
        if (piece) {
            setIsEditing(true);
            setCurrentPieceId(piece.idPiece);
            setFormData({ 
                nom: piece.nom, 
                reference: piece.reference, 
                quantiteEnStock: piece.quantiteEnStock 
            });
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
                setToastMessage("Référence mise à jour avec succès.");
            } else {
                await api.post('/pieces', formData);
                setToastMessage("Nouvelle référence ajoutée au catalogue.");
            }
            fetchPieces();
            setShowModal(false);
            setTimeout(() => setToastMessage(''), 4000);
        } catch (error) {
            console.error("Erreur enregistrement:", error);
            alert("Accès refusé (Erreur 403) : Votre rôle actuel ne vous permet pas de modifier l'inventaire sur le serveur.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Confirmez-vous le retrait de cette référence du catalogue ?")) {
            try {
                await api.delete(`/pieces/${id}`);
                fetchPieces();
                setToastMessage("Référence supprimée.");
                setTimeout(() => setToastMessage(''), 4000);
            } catch (error) {
                console.error("Erreur suppression:", error);
                alert("Erreur 403 (Non autorisé) ou pièce liée à une intervention.");
            }
        }
    };

    return (
        <>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
                *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
                .saas-root { min-height: 100vh; background: #FAFAFA; color: #09090B; font-family: 'Inter', system-ui, sans-serif; }
                
                .page-header { padding: 48px 48px 32px; max-width: 1400px; margin: 0 auto; display: flex; justify-content: space-between; align-items: flex-end; }
                .header-title { font-size: 32px; font-weight: 800; letter-spacing: -0.02em; color: #0F172A; margin-bottom: 8px; }
                .header-subtitle { font-size: 16px; color: #64748B; }

                .content-container { max-width: 1400px; margin: 0 auto; padding: 0 48px 64px; }

                .kpi-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; margin-bottom: 32px; }
                .kpi-card { background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 12px; padding: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); display: flex; align-items: center; justify-content: space-between; }
                .kpi-info { display: flex; flexDirection: column; gap: 8px; }
                .kpi-label { font-size: 13px; font-weight: 600; color: #64748B; text-transform: uppercase; letter-spacing: 0.05em; }
                .kpi-value { font-size: 32px; font-weight: 800; line-height: 1; color: #0F172A; }
                
                .toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; background: #FFFFFF; border: 1px solid #E2E8F0; padding: 16px 24px; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.02); }
                
                .filter-select { 
                    padding: 10px 36px 10px 14px; border: 1px solid #E2E8F0; border-radius: 8px; background-color: #F8FAFC; 
                    font-size: 14px; font-weight: 500; color: #0F172A; outline: none; cursor: pointer; transition: 0.2s;
                    appearance: none; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
                    background-repeat: no-repeat; background-position: right 12px center;
                }
                .filter-select:focus { border-color: #3B82F6; box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1); background-color: #FFFFFF; }

                .search-box { position: relative; width: 350px; }
                .search-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: #94A3B8; }
                .search-input { width: 100%; background: #F8FAFC; border: 1px solid #E2E8F0; color: #0F172A; padding: 10px 14px 10px 40px; border-radius: 8px; font-size: 14px; outline: none; transition: 0.2s; }
                .search-input:focus { background: #FFFFFF; border-color: #3B82F6; box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1); }

                .btn-primary { background: #0F172A; color: #FFFFFF; border: none; padding: 10px 20px; border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer; transition: 0.2s; display: inline-flex; alignItems: center; gap: 8px; }
                .btn-primary:hover { background: #334155; transform: translateY(-1px); }
                
                .btn-action-edit { background: #F8FAFC; color: #475569; border: 1px solid #E2E8F0; padding: 6px 12px; border-radius: 6px; font-size: 12px; font-weight: 600; cursor: pointer; transition: 0.2s; margin-right: 8px; }
                .btn-action-edit:hover { background: #FFFFFF; border-color: #94A3B8; color: #0F172A; }
                
                .btn-action-delete { background: #FEF2F2; color: #DC2626; border: 1px solid #FECACA; padding: 6px 12px; border-radius: 6px; font-size: 12px; font-weight: 600; cursor: pointer; transition: 0.2s; }
                .btn-action-delete:hover { background: #FEE2E2; border-color: #F87171; }

                .table-wrapper { background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.02); overflow: hidden; }
                .data-table { width: 100%; border-collapse: collapse; text-align: left; }
                .data-table th { padding: 16px 20px; font-size: 12px; font-weight: 600; color: #64748B; border-bottom: 1px solid #E2E8F0; background: #F8FAFC; text-transform: uppercase; }
                .data-table td { padding: 16px 20px; font-size: 14px; color: #0F172A; border-bottom: 1px solid #F1F5F9; vertical-align: middle; }
                .data-table tbody tr:hover { background: #FAFAFA; }
                
                .form-group { margin-bottom: 20px; }
                .form-label { display: block; font-size: 13px; font-weight: 600; color: #475569; margin-bottom: 8px; }
                .form-input { width: 100%; padding: 12px; border: 1px solid #E2E8F0; borderRadius: 8px; font-size: 14px; outline: none; background: #F8FAFC; transition: 0.2s; }
                .form-input:focus { background: #FFFFFF; border-color: #3B82F6; box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1); }

                @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
                @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
                .shimmer-row td { height: 60px; background: linear-gradient(90deg, #F8FAFC 25%, #F1F5F9 50%, #F8FAFC 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; }
                @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
            `}</style>

            <div className="saas-root">
                
                <NavBar 
                    utilisateur={userName} role={userRole} homeLink="/technicien"
                    liens={[
                        { nom: "Accueil", path: "/technicien" },
                        { nom: "Mes Missions", path: "/technicien/missions" },
                        { nom: "Calendrier", path: "/technicien/calendrier" },
                        { nom: "Inventaire", path: "/technicien/inventaire" }
                    ]}
                />

                <div className="page-header">
                    <div>
                        <h1 className="header-title">Magasin Central</h1>
                        <p className="header-subtitle">Gérez le catalogue des pièces détachées et surveillez les approvisionnements.</p>
                    </div>
                    <button className="btn-primary" onClick={() => handleOpenModal()}>
                        <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                        Nouvelle Référence
                    </button>
                </div>

                <div className="content-container">
                    <ToastAlert message={toastMessage} type="success" />

                    <div className="kpi-grid">
                        <div className="kpi-card">
                            <div className="kpi-info">
                                <span className="kpi-label">Références en base</span>
                                <span className="kpi-value">{stats.total}</span>
                            </div>
                            <div style={{ padding: '12px', background: '#F1F5F9', borderRadius: '50%', color: '#64748B' }}>
                                <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>
                            </div>
                        </div>
                        <div className="kpi-card" style={{ borderColor: stats.faible > 0 ? '#FDE68A' : '#E2E8F0', background: stats.faible > 0 ? '#FFFBEB' : '#FFFFFF' }}>
                            <div className="kpi-info">
                                <span className="kpi-label" style={{ color: stats.faible > 0 ? '#D97706' : '#64748B' }}>Stock Faible (&le; 5)</span>
                                <span className="kpi-value" style={{ color: stats.faible > 0 ? '#D97706' : '#0F172A' }}>{stats.faible}</span>
                            </div>
                            <div style={{ padding: '12px', background: stats.faible > 0 ? '#FEF3C7' : '#F1F5F9', borderRadius: '50%', color: stats.faible > 0 ? '#D97706' : '#64748B' }}>
                                <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                            </div>
                        </div>
                        <div className="kpi-card" style={{ borderColor: stats.rupture > 0 ? '#FECACA' : '#E2E8F0', background: stats.rupture > 0 ? '#FEF2F2' : '#FFFFFF' }}>
                            <div className="kpi-info">
                                <span className="kpi-label" style={{ color: stats.rupture > 0 ? '#DC2626' : '#64748B' }}>En Rupture</span>
                                <span className="kpi-value" style={{ color: stats.rupture > 0 ? '#DC2626' : '#0F172A' }}>{stats.rupture}</span>
                            </div>
                            <div style={{ padding: '12px', background: stats.rupture > 0 ? '#FEE2E2' : '#F1F5F9', borderRadius: '50%', color: stats.rupture > 0 ? '#DC2626' : '#64748B' }}>
                                <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>
                            </div>
                        </div>
                    </div>

                    <div className="toolbar">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <span style={{ fontSize: '13px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em' }}>État du Stock :</span>
                            <select 
                                className="filter-select"
                                value={filterStock}
                                onChange={e => setFilterStock(e.target.value)}
                            >
                                <option value="TOUS">Toutes les pièces</option>
                                <option value="EN_STOCK">En stock (+ de 5)</option>
                                <option value="FAIBLE">Stock Faible (1 à 5)</option>
                                <option value="RUPTURE">En Rupture (0)</option>
                            </select>
                        </div>

                        <div className="search-box">
                            <svg className="search-icon" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="8" cy="8" r="6"/><path d="M12 12l4 4"/></svg>
                            <input 
                                type="text" placeholder="Recherche par référence ou nom..." 
                                value={recherche} onChange={(e) => setRecherche(e.target.value)} 
                                className="search-input" 
                            />
                        </div>
                    </div>

                    <div className="table-wrapper">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th style={{ width: '25%' }}>Référence</th>
                                    <th style={{ width: '35%' }}>Désignation technique</th>
                                    <th style={{ width: '20%' }}>État du Stock</th>
                                    <th style={{ width: '20%', textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    [1,2,3,4].map(i => <tr key={i} className="shimmer-row"><td/><td/><td/><td/></tr>)
                                ) : piecesFiltrees.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" style={{ padding: '60px', textAlign: 'center', color: '#94A3B8', fontSize: '15px', fontWeight: 500 }}>
                                            Aucune pièce ne correspond à vos filtres.
                                        </td>
                                    </tr>
                                ) : piecesFiltrees.map(piece => (
                                    <tr key={piece.idPiece}>
                                        <td style={{ fontFamily: 'monospace', fontWeight: 600, color: '#475569' }}>{piece.reference}</td>
                                        <td style={{ fontWeight: 600, color: '#0F172A' }}>{piece.nom}</td>
                                        <td><StockBadge quantite={piece.quantiteEnStock} /></td>
                                        <td style={{ textAlign: 'right' }}>
                                            <button className="btn-action-edit" onClick={() => handleOpenModal(piece)}>Modifier</button>
                                            <button className="btn-action-delete" onClick={() => handleDelete(piece.idPiece)}>Retirer</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {showModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1050, padding: '24px', animation: 'fadeIn 0.2s ease-out' }}>
                    <div style={{ background: '#FFFFFF', borderRadius: '16px', width: '100%', maxWidth: '500px', boxShadow: '0 20px 40px -10px rgba(0,0,0,0.15)', overflow: 'hidden', animation: 'slideUp 0.3s ease-out' }}>
                        
                        <div style={{ padding: '24px 32px', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#F8FAFC' }}>
                            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#0F172A' }}>
                                {isEditing ? 'Éditer la référence' : 'Ajouter une pièce'}
                            </h3>
                            <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', fontSize: '24px', color: '#94A3B8', cursor: 'pointer' }}>×</button>
                        </div>

                        <form onSubmit={handleSave} style={{ padding: '32px' }}>
                            <div className="form-group">
                                <label className="form-label">Numéro de série / Référence</label>
                                <input type="text" className="form-input" placeholder="Ex: ROU-4589" value={formData.reference} onChange={e => setFormData({...formData, reference: e.target.value})} required />
                            </div>
                            
                            <div className="form-group">
                                <label className="form-label">Désignation technique</label>
                                <input type="text" className="form-input" placeholder="Ex: Routeur Cisco 24 ports" value={formData.nom} onChange={e => setFormData({...formData, nom: e.target.value})} required />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Quantité initiale</label>
                                <input type="number" className="form-input" value={formData.quantiteEnStock} onChange={e => setFormData({...formData, quantiteEnStock: parseInt(e.target.value) || 0})} min="0" required />
                            </div>

                            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '32px' }}>
                                <button type="button" onClick={() => setShowModal(false)} style={{ padding: '10px 20px', border: '1px solid #E2E8F0', background: '#FFFFFF', color: '#475569', borderRadius: '8px', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}>
                                    Annuler
                                </button>
                                <button type="submit" disabled={isSubmitting} style={{ padding: '10px 24px', border: 'none', background: '#0F172A', color: '#FFFFFF', borderRadius: '8px', fontSize: '14px', fontWeight: 600, cursor: 'pointer', transition: '0.2s', opacity: isSubmitting ? 0.7 : 1 }}>
                                    {isSubmitting ? 'Sauvegarde...' : 'Confirmer'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}