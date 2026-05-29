import React, { useState, useEffect } from 'react';
import api from '../services/api';
import NavBar from '../components/NavBar';
import SearchBar from '../components/SearchBar';
import PageHeader from '../components/PageHeader';
import LoadingIndicator from '../components/LoadingIndicator';

export default function InventaireTechnicien() {
    const [pieces, setPieces] = useState([]);
    const [loading, setLoading] = useState(true);
    const [recherche, setRecherche] = useState('');

    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [currentPieceId, setCurrentPieceId] = useState(null);
    const [formData, setFormData] = useState({ nom: '', reference: '', quantiteEnStock: 0 });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const userName = localStorage.getItem('user_name') || 'Technicien';
    const userRole = localStorage.getItem('user_role') || 'Gestion Stocks';

    const fetchPieces = async () => {
        try {
            const response = await api.get('/pieces');
            setPieces(response.data);
        } catch (error) {
            console.error("Erreur d'accès à l'inventaire:", error);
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

    const handleCloseModal = () => {
        setShowModal(false);
        setFormData({ nom: '', reference: '', quantiteEnStock: 0 });
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            if (isEditing) {
                await api.put(`/pieces/${currentPieceId}`, formData);
            } else {
                await api.post('/pieces', formData);
            }
            fetchPieces();
            handleCloseModal();
        } catch (error) {
            console.error("Erreur d'enregistrement:", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Confirmez-vous la suppression de cette référence du catalogue ?")) {
            try {
                await api.delete(`/pieces/${id}`);
                fetchPieces();
            } catch (error) {
                console.error("Erreur de suppression:", error);
                alert("Erreur technique : Composant lié à un historique.");
            }
        }
    };

    return (
        <div className="bg-light" style={{ minHeight: '100vh', fontFamily: 'Inter, system-ui, sans-serif' }}>
            <NavBar 
                utilisateur={userName} 
                role={userRole} 
                homeLink="/technicien"
                liens={[
                    { nom: "Mes missions", path: "/technicien", active: false },
                    { nom: "Calendrier", path: "/technicien/calendrier", active: false },
                    { nom: "Inventaire", path: "/technicien/inventaire", active: true }
                ]}
            />

            <div className="container py-5">
                <PageHeader 
                    title="Magasin Central" 
                    subtitle="Gestion du catalogue et des approvisionnements." 
                    actionButton={
                        <button className="btn btn-dark fw-medium px-4" onClick={() => handleOpenModal()}>
                            Enregistrer une référence
                        </button>
                    }
                />

                <div className="card border-0 shadow-sm rounded-2 overflow-hidden mt-4">
                    <div className="card-header bg-white border-bottom py-3 px-4 d-flex justify-content-between align-items-center">
                        <h6 className="m-0 fw-bold text-dark">Catalogue des pièces</h6>
                        <SearchBar valeur={recherche} onChange={setRecherche} placeholder="Référence ou désignation..." />
                    </div>
                    
                    <div className="table-responsive">
                        {loading ? (
                            <LoadingIndicator />
                        ) : (
                            <table className="table table-hover align-middle mb-0">
                                <thead className="bg-light text-muted">
                                    <tr style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                        <th className="px-4 py-3 border-0">Référence</th>
                                        <th className="py-3 border-0">Désignation</th>
                                        <th className="py-3 border-0">Volume en stock</th>
                                        <th className="text-end px-4 py-3 border-0">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {piecesFiltrees.map(piece => (
                                        <tr key={piece.idPiece}>
                                            <td className="px-4 fw-medium text-dark" style={{ fontSize: '13px' }}>{piece.reference}</td>
                                            <td className="text-dark" style={{ fontSize: '13px' }}>{piece.nom}</td>
                                            <td>
                                                <span className={`badge ${piece.quantiteEnStock > 5 ? 'bg-success' : 'bg-danger'} bg-opacity-10 ${piece.quantiteEnStock > 5 ? 'text-success' : 'text-danger'} fw-bold px-2 py-1 rounded-1`}>
                                                    {piece.quantiteEnStock} Unité(s)
                                                </span>
                                            </td>
                                            <td className="text-end px-4">
                                                <button className="btn btn-sm btn-light border text-dark me-2 fw-medium" onClick={() => handleOpenModal(piece)}>Modifier</button>
                                                <button className="btn btn-sm btn-outline-danger fw-medium" onClick={() => handleDelete(piece.idPiece)}>Retirer</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </div>

            {showModal && (
                <div className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center" style={{ backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1050 }}>
                    <div className="card border-0 shadow" style={{ width: '450px', borderRadius: '8px' }}>
                        <div className="card-header bg-dark text-white border-0 px-4 py-3 d-flex justify-content-between align-items-center">
                            <h5 className="fw-medium m-0" style={{ fontSize: '15px' }}>{isEditing ? 'Édition de référence' : 'Nouvelle nomenclature'}</h5>
                            <button type="button" className="btn-close btn-close-white" onClick={handleCloseModal}></button>
                        </div>
                        <div className="card-body p-4 bg-white">
                            <form onSubmit={handleSave}>
                                <div className="mb-3">
                                    <label className="form-label text-muted fw-bold" style={{ fontSize: '11px', textTransform: 'uppercase' }}>Numéro de série</label>
                                    <input type="text" className="form-control bg-light border-1" value={formData.reference} onChange={e => setFormData({...formData, reference: e.target.value})} required />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label text-muted fw-bold" style={{ fontSize: '11px', textTransform: 'uppercase' }}>Désignation technique</label>
                                    <input type="text" className="form-control bg-light border-1" value={formData.nom} onChange={e => setFormData({...formData, nom: e.target.value})} required />
                                </div>
                                <div className="mb-4">
                                    <label className="form-label text-muted fw-bold" style={{ fontSize: '11px', textTransform: 'uppercase' }}>Volume d'approvisionnement</label>
                                    <input type="number" className="form-control bg-light border-1" value={formData.quantiteEnStock} onChange={e => setFormData({...formData, quantiteEnStock: e.target.value})} min="0" required />
                                </div>
                                <div className="d-flex justify-content-end gap-2">
                                    <button type="button" className="btn btn-light border fw-medium" onClick={handleCloseModal}>Annuler</button>
                                    <button type="submit" className="btn btn-primary fw-medium" disabled={isSubmitting}>Confirmer</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}