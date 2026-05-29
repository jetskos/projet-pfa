import React, { useState, useEffect } from 'react';
import api from '../services/api';
import NavBar from '../components/NavBar';
import PageHeader from '../components/PageHeader';
import ToastAlert from '../components/ToastAlert';
import LoadingIndicator from '../components/LoadingIndicator';

export default function MaintenancePreventive() {
    const [alertes, setAlertes] = useState([]);
    const [equipements, setEquipements] = useState([]);
    const [loading, setLoading] = useState(true);

    const [formData, setFormData] = useState({ idEquipement: '', periodicite: 'MENSUELLE', typeDeControle: '', prochaineEcheance: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [toastMessage, setToastMessage] = useState('');

    const userName = localStorage.getItem('user_name') || 'Responsable';
    const userRole = localStorage.getItem('user_role') || 'Supervision';

    const fetchData = async () => {
        try {
            const [resAlertes, resEquipements] = await Promise.all([
                api.get('/maintenance-preventive/alertes'),
                api.get('/equipements/tous')
            ]);
            setAlertes(resAlertes.data);
            setEquipements(resEquipements.data);
        } catch (error) {
            console.error("Erreur de synchronisation:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handlePlanifier = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await api.post('/maintenance-preventive/planifier', {
                idEquipement: parseInt(formData.idEquipement),
                periodicite: formData.periodicite,
                prochaineEcheance: formData.prochaineEcheance,
                typeDeControle: formData.typeDeControle
            });
            setToastMessage("Calendrier d'entretien validé.");
            setFormData({ idEquipement: '', periodicite: 'MENSUELLE', typeDeControle: '', prochaineEcheance: '' });
            fetchData();
            setTimeout(() => setToastMessage(''), 4000);
        } catch (error) {
            console.error("Erreur de planification:", error);
        } finally {
            setIsSubmitting(false);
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
                <ToastAlert message={toastMessage} />
                <PageHeader 
                    title="Planification de Maintenance" 
                    subtitle="Configuration des protocoles préventifs et suivi des échéances." 
                />

                <div className="row g-4 mt-2">
                    <div className="col-lg-4">
                        <div className="card border-0 shadow-sm rounded-2">
                            <div className="card-header bg-white border-bottom py-3 px-4">
                                <h6 className="m-0 fw-bold text-dark">Formulaire de Planification</h6>
                            </div>
                            <div className="card-body p-4 bg-white">
                                <form onSubmit={handlePlanifier}>
                                    <div className="mb-3">
                                        <label className="form-label text-muted fw-bold" style={{ fontSize: '11px', textTransform: 'uppercase' }}>Cible</label>
                                        <select className="form-select bg-light border-1" value={formData.idEquipement} onChange={e => setFormData({...formData, idEquipement: e.target.value})} required>
                                            <option value="">Sélectionner un actif...</option>
                                            {equipements.map(eq => (
                                                <option key={eq.idEquipement} value={eq.idEquipement}>{eq.nom} ({eq.reference})</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label text-muted fw-bold" style={{ fontSize: '11px', textTransform: 'uppercase' }}>Fréquence</label>
                                        <select className="form-select bg-light border-1" value={formData.periodicite} onChange={e => setFormData({...formData, periodicite: e.target.value})}>
                                            <option value="HEBDOMADAIRE">Hebdomadaire</option>
                                            <option value="MENSUELLE">Mensuelle</option>
                                            <option value="TRIMESTRIELLE">Trimestrielle</option>
                                            <option value="ANNUELLE">Annuelle</option>
                                        </select>
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label text-muted fw-bold" style={{ fontSize: '11px', textTransform: 'uppercase' }}>Échéance Initiale</label>
                                        <input type="date" className="form-control bg-light border-1" value={formData.prochaineEcheance} onChange={e => setFormData({...formData, prochaineEcheance: e.target.value})} required />
                                    </div>
                                    <div className="mb-4">
                                        <label className="form-label text-muted fw-bold" style={{ fontSize: '11px', textTransform: 'uppercase' }}>Protocole d'intervention</label>
                                        <textarea className="form-control bg-light border-1" rows="3" value={formData.typeDeControle} onChange={e => setFormData({...formData, typeDeControle: e.target.value})} required></textarea>
                                    </div>
                                    <button type="submit" className="btn btn-dark w-100 fw-medium" disabled={isSubmitting}>
                                        Enregistrer la directive
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>

                    <div className="col-lg-8">
                        <div className="card border-0 shadow-sm rounded-2 h-100">
                            <div className="card-header bg-white border-bottom py-3 px-4">
                                <h6 className="m-0 fw-bold text-dark">Suivi des échéances programmées</h6>
                            </div>
                            <div className="card-body p-0 bg-white">
                                {loading ? (
                                    <LoadingIndicator />
                                ) : alertes.length === 0 ? (
                                    <div className="text-center p-5 text-muted fw-medium border-bottom">
                                        Aucun cycle de maintenance imminent enregistré.
                                    </div>
                                ) : (
                                    <ul className="list-group list-group-flush">
                                        {alertes.map(alerte => (
                                            <li key={alerte.idMaintenance} className="list-group-item p-4">
                                                <div className="d-flex justify-content-between align-items-start">
                                                    <div>
                                                        <h6 className="fw-bold mb-1 text-dark" style={{ fontSize: '14px' }}>
                                                            {alerte.equipement?.nom} <span className="text-muted fw-normal">| Réf: {alerte.equipement?.reference}</span>
                                                        </h6>
                                                        <p className="text-muted mb-2" style={{ fontSize: '13px' }}>{alerte.typeDeControle}</p>
                                                        <span className="badge bg-light text-dark border-1 px-2 py-1" style={{ fontSize: '11px' }}>CYCLE : {alerte.periodicite}</span>
                                                    </div>
                                                    <div className="text-end border-start ps-4 ms-2">
                                                        <div className="fw-bold text-danger" style={{ fontSize: '14px' }}>
                                                            {new Date(alerte.prochaineEcheance).toLocaleDateString('fr-FR')}
                                                        </div>
                                                        <div className="text-muted text-uppercase mb-2" style={{ fontSize: '10px' }}>Date limite</div>
                                                        <button className="btn btn-sm btn-outline-dark fw-medium">Créer O.T.</button>
                                                    </div>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}