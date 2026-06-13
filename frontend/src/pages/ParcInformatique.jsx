import React, { useState, useEffect } from 'react';
import api from '../services/api';
import NavBar from '../components/NavBar';
import StatusBadge from '../components/StatusBadge';
import ToastAlert from '../components/ToastAlert';

export default function ParcInformatique() {
    const [equipements, setEquipements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [recherche, setRecherche] = useState('');

    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [currentId, setCurrentId] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [toastMessage, setToastMessage] = useState('');
    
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

    const handleSave = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            if (isEditing) {
                await api.put(`/equipements/${currentId}`, formData);
                setToastMessage("Équipement mis à jour avec succès.");
            } else {
                await api.post('/equipements/ajouter', formData);
                setToastMessage("Nouvel équipement ajouté à l'inventaire.");
            }
            fetchEquipements();
            setShowModal(false);
            setTimeout(() => setToastMessage(''), 4000);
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
                alert("Impossible de supprimer cet équipement (lié à un historique).");
            }
        }
    };

    return (
        <div style={{ minHeight: '100vh', background: '#fafafa', fontFamily: "'Inter', system-ui, sans-serif" }}>
            <NavBar 
                utilisateur={userName} role={userRole} homeLink="/responsable"
                liens={[
                    { nom: "Supervision", path: "/responsable" },
                    { nom: "Parc Informatique", path: "/responsable/parc" },
                    { nom: "Préventif", path: "/responsable/preventif" },
                    { nom: "Rapports", path: "/responsable/rapports" }
                ]}
            />

            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
                <ToastAlert message={toastMessage} type="success" />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '32px' }}>
                    <div>
                        <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#111827', margin: '0 0 8px 0' }}>Parc Informatique</h1>
                        <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>Inventaire global et gestion des équipements.</p>
                    </div>
                    <button onClick={() => handleOpenModal()} style={{ background: '#111827', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '6px', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}>
                        Enregistrer un actif
                    </button>
                </div>

                <div style={{ background: '#ffffff', borderRadius: '8px', border: '1px solid #e5e7eb', overflow: 'hidden' }}>
                    <div style={{ padding: '16px 24px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#111827', margin: 0 }}>Inventaire global</h2>
                        <input type="text" placeholder="Recherche par référence..." value={recherche} onChange={(e) => setRecherche(e.target.value)} style={{ padding: '8px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '13px', width: '250px', outline: 'none' }} />
                    </div>
                    
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                                <th style={{ padding: '12px 24px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Référence</th>
                                <th style={{ padding: '12px 24px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Désignation</th>
                                <th style={{ padding: '12px 24px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Catégorie</th>
                                <th style={{ padding: '12px 24px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Localisation</th>
                                <th style={{ padding: '12px 24px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase' }}>Statut</th>
                                <th style={{ padding: '12px 24px', fontSize: '11px', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="6" style={{ padding: '32px', textAlign: 'center', color: '#6b7280', fontSize: '14px' }}>Chargement des données...</td></tr>
                            ) : equipementsFiltres.map(eq => (
                                <tr key={eq.idEquipement} style={{ borderBottom: '1px solid #f3f4f6' }}>
                                    <td style={{ padding: '16px 24px', fontSize: '13px', fontWeight: 600, color: '#111827' }}>{eq.reference}</td>
                                    <td style={{ padding: '16px 24px', fontSize: '13px', color: '#374151' }}>{eq.nom}</td>
                                    <td style={{ padding: '16px 24px', fontSize: '13px', color: '#6b7280' }}>{eq.type}</td>
                                    <td style={{ padding: '16px 24px', fontSize: '13px', color: '#6b7280' }}>{eq.localisation}</td>
                                    <td style={{ padding: '16px 24px' }}><StatusBadge status={eq.etat} /></td>
                                    <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                                        <button onClick={() => handleOpenModal(eq)} style={{ background: '#f3f4f6', color: '#4b5563', border: '1px solid #e5e7eb', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 500, cursor: 'pointer', marginRight: '8px' }}>Éditer</button>
                                        <button onClick={() => handleDelete(eq.idEquipement)} style={{ background: 'transparent', color: '#dc2626', border: '1px solid #fca5a5', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 500, cursor: 'pointer' }}>Retirer</button>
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
                    <div style={{ background: '#fff', width: '500px', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}>
                        <div style={{ padding: '20px 24px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: '#111827' }}>{isEditing ? 'Modification équipement' : 'Nouvel enregistrement'}</h3>
                            <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: '#6b7280' }}>×</button>
                        </div>
                        <div style={{ padding: '24px' }}>
                            <form onSubmit={handleSave}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>Référence</label>
                                        <input type="text" style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', outline: 'none' }} value={formData.reference} onChange={e => setFormData({...formData, reference: e.target.value})} required />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>Catégorie</label>
                                        <select style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', outline: 'none' }} value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
                                            <option value="SERVEUR">Serveur</option>
                                            <option value="POSTE_TRAVAIL">Poste de travail</option>
                                            <option value="RESEAU">Infrastructure Réseau</option>
                                            <option value="IMPRIMANTE">Périphérique</option>
                                        </select>
                                    </div>
                                </div>
                                <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>Désignation technique</label>
                                    <input type="text" style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', outline: 'none' }} value={formData.nom} onChange={e => setFormData({...formData, nom: e.target.value})} required />
                                </div>
                                <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>Secteur / Localisation</label>
                                    <input type="text" style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', outline: 'none' }} value={formData.localisation} onChange={e => setFormData({...formData, localisation: e.target.value})} required />
                                </div>
                                <div style={{ marginBottom: '24px' }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>Statut initial</label>
                                    <select style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '14px', outline: 'none' }} value={formData.etat} onChange={e => setFormData({...formData, etat: e.target.value})}>
                                        <option value="EN_MARCHE">Opérationnel</option>
                                        <option value="EN_PANNE">Défaillant</option>
                                        <option value="EN_MAINTENANCE">Maintenance</option>
                                    </select>
                                </div>
                                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                                    <button type="button" onClick={() => setShowModal(false)} style={{ padding: '10px 16px', border: '1px solid #d1d5db', background: '#fff', borderRadius: '6px', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}>Annuler</button>
                                    <button type="submit" disabled={isSubmitting} style={{ padding: '10px 16px', border: 'none', background: '#2563eb', color: '#fff', borderRadius: '6px', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}>
                                        {isSubmitting ? 'Validation...' : 'Confirmer'}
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