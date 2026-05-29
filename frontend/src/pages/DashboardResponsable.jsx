import React, { useState, useEffect } from 'react';
import api from '../services/api';
import NavBar from '../components/NavBar';
import SearchBar from '../components/SearchBar';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import LoadingIndicator from '../components/LoadingIndicator';
import ToastAlert from '../components/ToastAlert';

export default function DashboardResponsable() {
    const [demandes, setDemandes] = useState([]);
    const [techniciens, setTechniciens] = useState([]);
    const [loading, setLoading] = useState(true);

    const [rechercheTicket, setRechercheTicket] = useState('');
    const [rechercheTechnicien, setRechercheTechnicien] = useState('');

    const [demandeSelectionnee, setDemandeSelectionnee] = useState(null);
    const [idTechnicien, setIdTechnicien] = useState('');
    const [datePlanifiee, setDatePlanifiee] = useState('');
    const [priorite, setPriorite] = useState('NORMALE');
    
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [toastMessage, setToastMessage] = useState('');

    const userName = localStorage.getItem('user_name') || 'Responsable';
    const userRole = localStorage.getItem('user_role') || 'Supervision';

    useEffect(() => {
        fetchToutesLesDonnees();
    }, []);

    const fetchToutesLesDonnees = async () => {
        try {
            const [resDemandes, resTechniciens] = await Promise.all([
                api.get('/demandes'),
                api.get('/utilisateurs/techniciens')
            ]);
            setDemandes(resDemandes.data);
            setTechniciens(resTechniciens.data);
        } catch (error) {
            console.error("Erreur de récupération de la base de données:", error);
        } finally {
            setLoading(false);
        }
    };

    const demandesFiltrees = demandes.filter((d) => {
        const terme = rechercheTicket.toLowerCase();
        return (`tkt-${d.idDemande}`.toLowerCase().includes(terme) || 
               (d.nomDemandeur || '').toLowerCase().includes(terme) || 
               (d.nomEquipement || '').toLowerCase().includes(terme));
    });

    const fermerModal = () => {
        setDemandeSelectionnee(null);
        setIdTechnicien('');
        setDatePlanifiee('');
        setPriorite('NORMALE');
        setRechercheTechnicien(''); 
    };

    const handleAssigner = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        const userIdResponsable = localStorage.getItem('user_id');
        const dateAvecSecondes = datePlanifiee.length === 16 ? `${datePlanifiee}:00` : datePlanifiee;

        try {
            await api.post('/interventions/affecter', {
                idDemande: demandeSelectionnee.idDemande,
                idResponsable: parseInt(userIdResponsable), 
                idTechnicien: parseInt(idTechnicien),
                titre: `Maintenance Corrective - ${demandeSelectionnee.nomEquipement}`,
                datePlanifiee: dateAvecSecondes,
                priorite: priorite
            });
            
            fermerModal();
            fetchToutesLesDonnees(); // Rafraîchissement global
            setToastMessage(`Ordre de travail TKT-${demandeSelectionnee.idDemande} assigné avec succès.`);
            setTimeout(() => setToastMessage(''), 4000);
        } catch (error) {
            console.error("Erreur d'assignation:", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const demandesNouvelles = demandes.filter(d => d.statut === 'NOUVEAU').length;
    const dateMinimale = new Date().toISOString().slice(0, 16);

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
                <PageHeader title="Supervision Helpdesk" subtitle="Gestion des tickets et assignation technique." />

                <div className="card border-0 shadow-sm rounded-2 overflow-hidden mt-4">
                    <div className="card-header bg-white border-bottom py-3 px-4 d-flex justify-content-between align-items-center">
                        <h6 className="m-0 fw-bold text-dark">Tickets en attente ({demandesNouvelles})</h6>
                        <SearchBar valeur={rechercheTicket} onChange={setRechercheTicket} placeholder="Référence ou équipement..." />
                    </div>
                    
                    <div className="table-responsive">
                        {loading ? (
                            <LoadingIndicator />
                        ) : demandesFiltrees.length === 0 ? (
                            <div className="p-5 text-center text-muted">Aucun résultat correspondant.</div>
                        ) : (
                            <table className="table table-hover align-middle mb-0">
                                <thead className="bg-light text-muted">
                                    <tr style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                        <th className="px-4 border-0 py-3">Référence</th>
                                        <th className="border-0 py-3">Demandeur</th>
                                        <th className="border-0 py-3">Incident Déclaré</th>
                                        <th className="border-0 py-3">Statut</th>
                                        <th className="text-end px-4 border-0 py-3">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {demandesFiltrees.map((demande) => (
                                        <tr key={demande.idDemande}>
                                            <td className="px-4 text-dark fw-bold" style={{ fontSize: '13px' }}>TKT-{demande.idDemande}</td>
                                            <td style={{ fontSize: '13px' }}>{demande.nomDemandeur}</td>
                                            <td>
                                                <div className="fw-bold text-dark" style={{ fontSize: '13px' }}>{demande.nomEquipement}</div>
                                                <div className="text-muted text-truncate" style={{ maxWidth: '250px', fontSize: '12px' }}>{demande.description}</div>
                                            </td>
                                            <td><StatusBadge status={demande.statut} /></td>
                                            <td className="text-end px-4 py-3">
                                                <button 
                                                    className="btn btn-sm btn-dark px-3 fw-medium"
                                                    onClick={() => setDemandeSelectionnee(demande)}
                                                    disabled={demande.statut !== 'NOUVEAU'}
                                                >
                                                    {demande.statut !== 'NOUVEAU' ? 'Verrouillé' : 'Assigner'}
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </div>

            {/* Modale d'assignation simplifiée et professionnelle */}
            {demandeSelectionnee && (
                <div className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center" style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)', zIndex: 1050 }}>
                    <div className="card border-0 shadow" style={{ width: '500px', borderRadius: '8px' }}>
                        <div className="card-header bg-dark text-white border-0 px-4 py-3 d-flex justify-content-between align-items-center">
                            <h5 className="m-0 fw-medium" style={{ fontSize: '15px' }}>Planification - TKT-{demandeSelectionnee.idDemande}</h5>
                            <button type="button" className="btn-close btn-close-white" onClick={fermerModal}></button>
                        </div>
                        <div className="card-body p-4 bg-white">
                            <form onSubmit={handleAssigner}>
                                <div className="mb-3">
                                    <label className="form-label text-muted fw-bold" style={{ fontSize: '11px', textTransform: 'uppercase' }}>Technicien assigné</label>
                                    <select className="form-select bg-light border-1" value={idTechnicien} onChange={(e) => setIdTechnicien(e.target.value)} required>
                                        <option value="">Sélectionner une ressource...</option>
                                        {techniciens.map(tech => (
                                            <option key={tech.idUtilisateur} value={tech.idUtilisateur}>{tech.nom} {tech.prenom} - {tech.specialite || 'Généraliste'}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="mb-3">
                                    <label className="form-label text-muted fw-bold" style={{ fontSize: '11px', textTransform: 'uppercase' }}>Date requise</label>
                                    <input type="datetime-local" className="form-control bg-light border-1" value={datePlanifiee} min={dateMinimale} onChange={(e) => setDatePlanifiee(e.target.value)} required />
                                </div>
                                <div className="mb-4">
                                    <label className="form-label text-muted fw-bold" style={{ fontSize: '11px', textTransform: 'uppercase' }}>Niveau de priorité</label>
                                    <select className="form-select bg-light border-1" value={priorite} onChange={(e) => setPriorite(e.target.value)}>
                                        <option value="BASSE">Basse</option>
                                        <option value="NORMALE">Normale</option>
                                        <option value="HAUTE">Haute</option>
                                        <option value="URGENTE">Urgente</option>
                                    </select>
                                </div>
                                <div className="d-flex justify-content-end gap-2 border-top pt-3">
                                    <button type="button" className="btn btn-light fw-medium border" onClick={fermerModal}>Annuler</button>
                                    <button type="submit" className="btn btn-primary fw-medium" disabled={isSubmitting || !idTechnicien || !datePlanifiee}>Confirmer l'assignation</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}