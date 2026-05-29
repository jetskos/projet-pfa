import React, { useState, useEffect } from 'react';
import api from '../services/api';
import NavBar from '../components/NavBar';
import SearchBar from '../components/SearchBar';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import LoadingIndicator from '../components/LoadingIndicator';

export default function ParcInformatique() {
    const [equipements, setEquipements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [recherche, setRecherche] = useState('');

    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [currentId, setCurrentId] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const [formData, setFormData] = useState({
        reference: '', nom: '', type: 'SERVEUR', localisation: '', etat: 'EN_MARCHE'
    });

    const userName = localStorage.getItem('user_name') || 'Responsable';
    const userRole = localStorage.getItem('user_role') || 'Supervision';

    const fetchEquipements = async () => {
        try {
            const response = await api.get('/equipements/tous');
            setEquipements(response.data);
        } catch (error) {
            console.error("Erreur de chargement du parc:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEquipements();
    }, []);

    const equipementsFiltres = equipements.filter(eq => {
        const terme = recherche.toLowerCase();
        return (eq.nom || '').toLowerCase().includes(terme) || 
               (eq.reference || '').toLowerCase().includes(terme);
    });

    const handleOpenModal = (equipement = null) => {
        if (equipement) {
            setIsEditing(true);
            setCurrentId(equipement.idEquipement);
            setFormData({
                reference: equipement.reference || '',
                nom: equipement.nom || '',
                type: equipement.type || 'SERVEUR',
                localisation: equipement.localisation || '',
                etat: equipement.etat || 'EN_MARCHE'
            });
        } else {
            setIsEditing(false);
            setCurrentId(null);
            setFormData({ reference: '', nom: '', type: 'SERVEUR', localisation: '', etat: 'EN_MARCHE' });
        }
        setShowModal(true);
    };

    const handleCloseModal = () => setShowModal(false);

    const handleSave = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            if (isEditing) {
                await api.put(`/equipements/${currentId}`, formData);
            } else {
                await api.post('/equipements/ajouter', formData);
            }
            fetchEquipements();
            handleCloseModal();
        } catch (error) {
            console.error("Erreur sauvegarde:", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Confirmez-vous la suppression définitive de cet actif ?")) {
            try {
                await api.delete(`/equipements/${id}`);
                fetchEquipements();
            } catch (error) {
                console.error("Erreur suppression:", error);
            }
        }
    };

    return (
        <div className="bg-light" style={{ minHeight: '100vh', fontFamily: 'Inter, system-ui, sans-serif' }}>
            <NavBar 
                utilisateur={userName} 
                role={userRole} 
                homeLink="/responsable"
                liens={[
                    { nom: "Supervision", path: "/responsable" },
                    { nom: "Parc Informatique", path: "/responsable/parc" },
                    { nom: "Préventif", path: "/responsable/preventif" },
                    { nom: "Rapports", path: "/responsable/rapports" }
                ]}
            />

            <div className="container py-5">
                <PageHeader 
                    title="Gestion du Parc Informatique" 
                    subtitle="Inventaire global et gestion des équipements." 
                    actionButton={
                        <button className="btn btn-dark px-4 fw-medium" onClick={() => handleOpenModal()}>
                            Enregistrer un actif
                        </button>
                    }
                />

                <div className="card border-0 shadow-sm rounded-2 overflow-hidden mt-4">
                    <div className="card-header bg-white border-bottom py-3 px-4 d-flex justify-content-between align-items-center">
                        <h6 className="m-0 fw-bold text-dark">Inventaire global</h6>
                        <SearchBar valeur={recherche} onChange={setRecherche} placeholder="Référence ou nom..." />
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
                                        <th className="py-3 border-0">Catégorie</th>
                                        <th className="py-3 border-0">Localisation</th>
                                        <th className="py-3 border-0">Statut</th>
                                        <th className="text-end px-4 py-3 border-0">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {equipementsFiltres.map(eq => (
                                        <tr key={eq.idEquipement}>
                                            <td className="px-4 fw-bold text-dark" style={{ fontSize: '13px' }}>{eq.reference}</td>
                                            <td style={{ fontSize: '13px' }}>{eq.nom}</td>
                                            <td className="text-muted" style={{ fontSize: '13px' }}>{eq.type}</td>
                                            <td className="text-muted" style={{ fontSize: '13px' }}>{eq.localisation}</td>
                                            <td><StatusBadge status={eq.etat} /></td>
                                            <td className="text-end px-4">
                                                <button className="btn btn-sm btn-light border text-dark fw-medium px-3 me-2" onClick={() => handleOpenModal(eq)}>Éditer</button>
                                                <button className="btn btn-sm btn-outline-danger fw-medium px-3" onClick={() => handleDelete(eq.idEquipement)}>Retirer</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </div>

            {/* Modal conservé sans altération mais styles uniformisés */}
            {showModal && (
                <div className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center" style={{ backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1050 }}>
                    <div className="card border-0 shadow" style={{ width: '500px', borderRadius: '8px' }}>
                        <div className="card-header bg-dark text-white border-0 px-4 py-3 d-flex justify-content-between align-items-center">
                            <h5 className="fw-medium m-0" style={{ fontSize: '15px' }}>{isEditing ? 'Modification équipement' : 'Nouvel enregistrement'}</h5>
                            <button type="button" className="btn-close btn-close-white" onClick={handleCloseModal}></button>
                        </div>
                        <div className="card-body p-4 bg-white">
                            <form onSubmit={handleSave}>
                                {/* ... [Le contenu du formulaire est identique à votre version, épuré des hardcodes] ... */}
                                <div className="row mb-3 g-3">
                                    <div className="col-6">
                                        <label className="form-label text-muted fw-bold" style={{ fontSize: '11px', textTransform: 'uppercase' }}>Référence</label>
                                        <input type="text" className="form-control bg-light border-1" value={formData.reference} onChange={e => setFormData({...formData, reference: e.target.value})} required />
                                    </div>
                                    <div className="col-6">
                                        <label className="form-label text-muted fw-bold" style={{ fontSize: '11px', textTransform: 'uppercase' }}>Catégorie</label>
                                        <select className="form-select bg-light border-1" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
                                            <option value="SERVEUR">Serveur</option>
                                            <option value="POSTE_TRAVAIL">Poste de travail</option>
                                            <option value="RESEAU">Infrastructure Réseau</option>
                                            <option value="IMPRIMANTE">Périphérique</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="mb-3">
                                    <label className="form-label text-muted fw-bold" style={{ fontSize: '11px', textTransform: 'uppercase' }}>Désignation technique</label>
                                    <input type="text" className="form-control bg-light border-1" value={formData.nom} onChange={e => setFormData({...formData, nom: e.target.value})} required />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label text-muted fw-bold" style={{ fontSize: '11px', textTransform: 'uppercase' }}>Secteur / Localisation</label>
                                    <input type="text" className="form-control bg-light border-1" value={formData.localisation} onChange={e => setFormData({...formData, localisation: e.target.value})} required />
                                </div>
                                <div className="mb-4">
                                    <label className="form-label text-muted fw-bold" style={{ fontSize: '11px', textTransform: 'uppercase' }}>Statut initial</label>
                                    <select className="form-select bg-light border-1" value={formData.etat} onChange={e => setFormData({...formData, etat: e.target.value})}>
                                        <option value="EN_MARCHE">Opérationnel</option>
                                        <option value="EN_PANNE">Défaillant</option>
                                        <option value="EN_MAINTENANCE">Maintenance</option>
                                    </select>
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