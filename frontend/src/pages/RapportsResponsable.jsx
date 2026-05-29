import React, { useState, useEffect } from 'react';
import api from '../services/api';
import NavBar from '../components/NavBar';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import LoadingIndicator from '../components/LoadingIndicator';

export default function RapportsResponsable() {
    const [rapports, setRapports] = useState([]);
    const [loading, setLoading] = useState(true);
    
    const [recherche, setRecherche] = useState('');
    const [filtreResultat, setFiltreResultat] = useState('');
    
    const [selectedRapport, setSelectedRapport] = useState(null);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);

    const userName = localStorage.getItem('user_name') || 'Responsable';
    const userRole = localStorage.getItem('user_role') || 'Supervision';

    const fetchRapports = async () => {
        try {
            setLoading(true);
            const response = await api.get('/rapports/tous');
            setRapports(response.data);
        } catch (error) {
            console.error("Erreur de récupération:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRapports();
    }, []);

    const rapportsFiltres = rapports.filter(rap => {
        const matchTexte = (rap.resume || '').toLowerCase().includes(recherche.toLowerCase()) || 
                           `rpt-${rap.idRapport}`.includes(recherche.toLowerCase());
        const matchStatut = filtreResultat === '' || rap.resultat === filtreResultat;
        return matchTexte && matchStatut;
    });

    const handleViewDetails = (rapport) => {
        setSelectedRapport(rapport);
        setIsViewModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsViewModalOpen(false);
        setSelectedRapport(null);
    };

    const handleApprove = async (idRapport) => {
        try {
            await api.patch(`/rapports/${idRapport}/approuver`);
            setRapports(currentRapports => 
                currentRapports.map(rap => 
                    rap.idRapport === idRapport ? { ...rap, estApprouve: true } : rap
                )
            );
            handleCloseModal();
        } catch (error) {
            console.error("Erreur d'approbation:", error);
        }
    };

    const handleDownloadPDF = async (idIntervention) => {
        try {
            const response = await api.get(`/interventions/${idIntervention}/pdf`, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Document_RPT_INT_${idIntervention}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
        } catch (error) {
            console.error("Erreur génération fichier:", error);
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
                    title="Audit des Rapports" 
                    subtitle="Validation hiérarchique et archives techniques." 
                    actionButton={
                        <div className="badge bg-secondary bg-opacity-10 text-dark px-3 py-2 rounded-1 border">
                            {rapportsFiltres.length} Enregistrement(s)
                        </div>
                    }
                />

                <div className="card border-0 shadow-sm rounded-2 overflow-hidden mt-4">
                    <div className="card-header bg-white border-bottom py-3 px-4 d-flex justify-content-between align-items-center gap-3">
                        <h6 className="m-0 fw-bold text-dark d-none d-md-block">Registre</h6>
                        
                        <div className="d-flex gap-2 flex-grow-1 justify-content-md-end">
                            <select className="form-select bg-light border-1" style={{ maxWidth: '200px' }} value={filtreResultat} onChange={(e) => setFiltreResultat(e.target.value)}>
                                <option value="">Tous les diagnostics</option>
                                <option value="Opérationnel">Opérationnel</option>
                                <option value="Non Réparé">Anomalie Critique</option>
                            </select>
                            <input type="text" className="form-control bg-light border-1" placeholder="Recherche..." style={{ maxWidth: '250px' }} value={recherche} onChange={(e) => setRecherche(e.target.value)} />
                        </div>
                    </div>
                    
                    <div className="table-responsive">
                        {loading ? (
                            <LoadingIndicator />
                        ) : (
                            <table className="table table-hover align-middle mb-0">
                                <thead className="bg-light text-muted">
                                    <tr style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                        <th className="px-4 py-3 border-0">Référence</th>
                                        <th className="py-3 border-0">Date de transmission</th>
                                        <th className="py-3 border-0">Résumé</th>
                                        <th className="py-3 border-0">Diagnostic</th>
                                        <th className="py-3 border-0">Validation</th>
                                        <th className="text-end px-4 py-3 border-0">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {rapportsFiltres.map(rap => (
                                        <tr key={rap.idRapport}>
                                            <td className="px-4 fw-bold text-dark" style={{ fontSize: '13px' }}>RPT-{rap.idRapport}</td>
                                            <td className="text-muted" style={{ fontSize: '13px' }}>
                                                {new Date(rap.dateRapport).toLocaleDateString('fr-FR')}
                                            </td>
                                            <td className="text-truncate text-muted" style={{ maxWidth: '200px', fontSize: '13px' }}>{rap.resume}</td>
                                            <td><StatusBadge status={rap.resultat} /></td>
                                            <td>
                                                <span className={`badge ${rap.estApprouve ? 'bg-primary text-primary' : 'bg-warning text-warning'} bg-opacity-10 fw-bold px-2 py-1 rounded-1`}>
                                                    {rap.estApprouve ? 'APPROUVÉ' : 'EN ATTENTE'}
                                                </span>
                                            </td>
                                            <td className="text-end px-4">
                                                <button className="btn btn-sm btn-light border text-dark fw-medium me-2" onClick={() => handleViewDetails(rap)}>Inspection</button>
                                                <button className="btn btn-sm btn-dark fw-medium" onClick={() => handleDownloadPDF(rap.intervention?.idIntervention)}>Exporter</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </div>

            {/* Modal conservé sans altération */}
            {isViewModalOpen && selectedRapport && (
                <div className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center" style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)', zIndex: 1050 }}>
                    <div className="card border-0 shadow" style={{ width: '600px', borderRadius: '8px', overflow: 'hidden' }}>
                        <div className="card-header bg-dark text-white border-0 px-4 py-3 d-flex justify-content-between align-items-center">
                            <h5 className="m-0 fw-medium" style={{ fontSize: '15px' }}>Dossier RPT-{selectedRapport.idRapport}</h5>
                            <button type="button" className="btn-close btn-close-white" onClick={handleCloseModal}></button>
                        </div>
                        <div className="card-body p-4 bg-white">
                            {/* Données d'audit standardisées */}
                            <div className="row mb-4">
                                <div className="col-6">
                                    <p className="text-muted mb-1 text-uppercase fw-bold" style={{ fontSize: '10px' }}>Intervention liée</p>
                                    <p className="fw-medium text-dark m-0" style={{ fontSize: '13px' }}>INT-{selectedRapport.intervention?.idIntervention}</p>
                                </div>
                                <div className="col-6">
                                    <p className="text-muted mb-1 text-uppercase fw-bold" style={{ fontSize: '10px' }}>Exécution</p>
                                    <p className="fw-medium text-dark m-0" style={{ fontSize: '13px' }}>{selectedRapport.dureeMinutes} minutes</p>
                                </div>
                            </div>
                            <div className="mb-4">
                                <p className="text-muted mb-1 text-uppercase fw-bold" style={{ fontSize: '10px' }}>Relevé technique</p>
                                <p className="bg-light p-3 border-1 rounded-1 m-0 text-dark" style={{ fontSize: '13px', whiteSpace: 'pre-wrap' }}>
                                    {selectedRapport.actionsRealisees}
                                </p>
                            </div>
                        </div>
                        <div className="card-footer bg-light border-top px-4 py-3 d-flex justify-content-end gap-2">
                            <button type="button" className="btn btn-light border fw-medium" onClick={handleCloseModal}>Clôturer la vue</button>
                            {!selectedRapport.estApprouve && (
                                <button type="button" className="btn btn-primary fw-medium" onClick={() => handleApprove(selectedRapport.idRapport)}>Apposition de signature</button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}