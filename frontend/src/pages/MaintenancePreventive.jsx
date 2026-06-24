import React, { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import NavBar from '../components/NavBar';
import ToastAlert from '../components/ToastAlert';

export default function MaintenancePreventive() {
    // ─── ÉTATS GLOBAUX ───
    const [alertes, setAlertes] = useState([]);
    const [equipements, setEquipements] = useState([]);
    const [techniciens, setTechniciens] = useState([]);
    const [loading, setLoading] = useState(true);
    const [toastMessage, setToastMessage] = useState('');

    // ─── ÉTATS FORMULAIRE CRÉATION ───
    const [formData, setFormData] = useState({ idEquipement: '', periodicite: 'MENSUELLE', typeDeControle: '', prochaineEcheance: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    // Recherche personnalisée pour les équipements
    const [eqSearch, setEqSearch] = useState('');
    const [showEqDropdown, setShowEqDropdown] = useState(false);
    const eqDropdownRef = useRef(null);

    // ─── ÉTATS RECHERCHE & FILTRES (Liste) ───
    const [searchAlerte, setSearchAlerte] = useState('');
    const [filterFreq, setFilterFreq] = useState('TOUTES');

    // ─── ÉTATS MODALES (Édition & Assignation) ───
    const [editingAlerte, setEditingAlerte] = useState(null);
    const [assigningAlerte, setAssigningAlerte] = useState(null);
    const [assignData, setAssignData] = useState({ idTechnicien: '', datePlanifiee: '', priorite: 'NORMALE' });

    const userName = localStorage.getItem('user_name') || 'Responsable';
    const userRole = localStorage.getItem('user_role') || 'Supervision';

    // ─── CHARGEMENT DES DONNÉES ───
    const fetchData = async () => {
        try {
            const [resAlertes, resEq, resTech] = await Promise.all([
                api.get('/maintenance-preventive/alertes').catch(() => ({ data: [] })),
                api.get('/equipements/tous').catch(() => ({ data: [] })),
                api.get('/utilisateurs/techniciens').catch(() => ({ data: [] }))
            ]);
            setAlertes(resAlertes.data);
            setEquipements(resEq.data);
            setTechniciens(resTech.data);
        } catch (error) {
            console.error("Erreur de synchronisation:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    // Fermer le dropdown d'équipement au clic à l'extérieur
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (eqDropdownRef.current && !eqDropdownRef.current.contains(event.target)) setShowEqDropdown(false);
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // ─── HANDLERS ───
    const handlePlanifier = async (e) => {
        e.preventDefault();
        if (!formData.idEquipement) { setToastMessage("Veuillez sélectionner un équipement"); return; }
        setIsSubmitting(true);
        try {
            await api.post('/maintenance-preventive/planifier', {
                idEquipement: parseInt(formData.idEquipement),
                periodicite: formData.periodicite,
                prochaineEcheance: formData.prochaineEcheance,
                typeDeControle: formData.typeDeControle
            });
            setToastMessage("Calendrier d'entretien préventif validé.");
            setFormData({ idEquipement: '', periodicite: 'MENSUELLE', typeDeControle: '', prochaineEcheance: '' });
            setEqSearch('');
            fetchData();
            setTimeout(() => setToastMessage(''), 4000);
        } catch (error) {
            console.error("Erreur de planification:", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            // Note: Assurez-vous d'avoir ce endpoint PUT dans votre backend
            await api.put(`/maintenance-preventive/${editingAlerte.idMaintenance}`, {
                periodicite: editingAlerte.periodicite,
                prochaineEcheance: editingAlerte.prochaineEcheance,
                typeDeControle: editingAlerte.typeDeControle
            });
            setToastMessage("Maintenance mise à jour avec succès.");
            setEditingAlerte(null);
            fetchData();
            setTimeout(() => setToastMessage(''), 4000);
        } catch (error) {
            console.error("Erreur lors de la mise à jour:", error);
        }
    };

    const handleAssign = async (e) => {
        e.preventDefault();
        try {
            const userIdResponsable = localStorage.getItem('user_id') || 1;
            const dateAvecSecondes = assignData.datePlanifiee.length === 16 ? `${assignData.datePlanifiee}:00` : assignData.datePlanifiee;
            
            // On utilise l'endpoint d'assignation standard (ou un spécifique préventif selon votre backend)
            await api.post('/interventions/affecter', {
                idMaintenancePreventive: assigningAlerte.idMaintenance,
                idResponsable: parseInt(userIdResponsable),
                idTechnicien: parseInt(assignData.idTechnicien),
                titre: `[Préventif] ${assigningAlerte.equipement?.nom} - ${assigningAlerte.typeDeControle.substring(0, 20)}...`,
                datePlanifiee: dateAvecSecondes,
                priorite: assignData.priorite,
                typeIntervention: 'PREVENTIVE' // Important si votre enum l'exige
            });
            setToastMessage("Ordre de travail généré et assigné au technicien.");
            setAssigningAlerte(null);
            fetchData();
            setTimeout(() => setToastMessage(''), 4000);
        } catch (error) {
            console.error("Erreur lors de l'assignation:", error);
        }
    };

    // ─── DONNÉES FILTRÉES ───
    const filteredEquipements = equipements.filter(eq => 
        eq.nom.toLowerCase().includes(eqSearch.toLowerCase()) || 
        eq.reference.toLowerCase().includes(eqSearch.toLowerCase())
    );

    const filteredAlertes = alertes.filter(a => {
        const matchSearch = (a.equipement?.nom || '').toLowerCase().includes(searchAlerte.toLowerCase()) ||
                            (a.equipement?.reference || '').toLowerCase().includes(searchAlerte.toLowerCase()) ||
                            (a.typeDeControle || '').toLowerCase().includes(searchAlerte.toLowerCase());
        const matchFreq = filterFreq === 'TOUTES' || a.periodicite === filterFreq;
        return matchSearch && matchFreq;
    }).sort((a, b) => new Date(a.prochaineEcheance) - new Date(b.prochaineEcheance)); // Trier par date croissante

    const selectedEqName = equipements.find(eq => eq.idEquipement === parseInt(formData.idEquipement))?.nom || 'Sélectionner un équipement...';

    return (
        <div style={{ minHeight: '100vh', background: '#FAFAFA', fontFamily: "'Inter', system-ui, sans-serif", color: '#09090B' }}>
            
            <NavBar 
                utilisateur={userName} role={userRole} homeLink="/responsable"
                liens={[
                    { nom: "Accueil", path: "/responsable" },
                    { nom: "Supervision", path: "/responsable/supervision" },
                    { nom: "Parc Informatique", path: "/responsable/parc" },
                    { nom: "Préventif", path: "/responsable/preventif" },
                    { nom: "Rapports", path: "/responsable/rapports" }
                ]}
            />

            <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '48px 32px' }}>
                <ToastAlert message={toastMessage} type="success" />

                <div style={{ marginBottom: '32px' }}>
                    <h1 style={{ fontSize: '32px', fontWeight: 700, letterSpacing: '-0.02em', margin: '0 0 8px 0' }}>Maintenance Préventive</h1>
                    <p style={{ fontSize: '15px', color: '#71717A', margin: 0 }}>Configurez les protocoles récurrents et générez vos ordres de travail.</p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2.5fr', gap: '24px', alignItems: 'start' }}>
                    
                    {/* ─── COLONNE GAUCHE : FORMULAIRE ─── */}
                    <div style={{ background: '#FFF', borderRadius: '12px', border: '1px solid #E4E4E7', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
                        <div style={{ padding: '20px 24px', borderBottom: '1px solid #E4E4E7', background: '#FAFAFA', borderRadius: '12px 12px 0 0' }}>
                            <h2 style={{ fontSize: '15px', fontWeight: 600, margin: 0 }}>Nouveau Protocole</h2>
                        </div>
                        <div style={{ padding: '24px' }}>
                            <form onSubmit={handlePlanifier}>
                                
                                {/* Recherche d'équipement custom */}
                                <div style={{ marginBottom: '20px' }} ref={eqDropdownRef}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#52525B', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Équipement Cible</label>
                                    <div 
                                        onClick={() => setShowEqDropdown(!showEqDropdown)}
                                        style={{ width: '100%', padding: '12px 16px', background: '#FFF', border: '1px solid #E4E4E7', borderRadius: '8px', fontSize: '14px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                                    >
                                        <span style={{ color: formData.idEquipement ? '#000' : '#A1A1AA' }}>{selectedEqName}</span>
                                        <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9l6 6 6-6"/></svg>
                                    </div>
                                    
                                    {showEqDropdown && (
                                        <div style={{ position: 'absolute', zIndex: 10, width: '300px', marginTop: '4px', background: '#FFF', border: '1px solid #E4E4E7', borderRadius: '8px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                                            <div style={{ padding: '8px', borderBottom: '1px solid #E4E4E7' }}>
                                                <input 
                                                    type="text" autoFocus placeholder="Rechercher (nom, réf)..." 
                                                    value={eqSearch} onChange={e => setEqSearch(e.target.value)}
                                                    style={{ width: '100%', padding: '8px 12px', border: 'none', background: '#F4F4F5', borderRadius: '6px', fontSize: '13px', outline: 'none' }}
                                                />
                                            </div>
                                            <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                                                {filteredEquipements.length === 0 ? (
                                                    <div style={{ padding: '12px', fontSize: '13px', color: '#A1A1AA', textAlign: 'center' }}>Aucun équipement trouvé</div>
                                                ) : (
                                                    filteredEquipements.map(eq => (
                                                        <div 
                                                            key={eq.idEquipement} 
                                                            onClick={() => { setFormData({...formData, idEquipement: eq.idEquipement}); setShowEqDropdown(false); }}
                                                            style={{ padding: '10px 16px', fontSize: '13px', cursor: 'pointer', borderBottom: '1px solid #F4F4F5' }}
                                                            onMouseEnter={e => e.currentTarget.style.background = '#F4F4F5'}
                                                            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                                        >
                                                            <div style={{ fontWeight: 500, color: '#000' }}>{eq.nom}</div>
                                                            <div style={{ fontSize: '11px', color: '#71717A' }}>Réf: {eq.reference}</div>
                                                        </div>
                                                    ))
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div style={{ marginBottom: '20px' }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#52525B', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Fréquence</label>
                                    <select style={{ width: '100%', padding: '12px 16px', border: '1px solid #E4E4E7', borderRadius: '8px', fontSize: '14px', outline: 'none', background: '#FFF' }} value={formData.periodicite} onChange={e => setFormData({...formData, periodicite: e.target.value})}>
                                        <option value="HEBDOMADAIRE">Hebdomadaire</option>
                                        <option value="MENSUELLE">Mensuelle</option>
                                        <option value="TRIMESTRIELLE">Trimestrielle</option>
                                        <option value="ANNUELLE">Annuelle</option>
                                    </select>
                                </div>
                                <div style={{ marginBottom: '20px' }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#52525B', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Date d'échéance initiale</label>
                                    <input type="date" style={{ width: '100%', padding: '12px 16px', border: '1px solid #E4E4E7', borderRadius: '8px', fontSize: '14px', outline: 'none', background: '#FFF' }} value={formData.prochaineEcheance} onChange={e => setFormData({...formData, prochaineEcheance: e.target.value})} required />
                                </div>
                                <div style={{ marginBottom: '28px' }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#52525B', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Protocole technique</label>
                                    <textarea style={{ width: '100%', padding: '12px 16px', border: '1px solid #E4E4E7', borderRadius: '8px', fontSize: '14px', outline: 'none', resize: 'none', background: '#FFF' }} rows="4" placeholder="Détaillez les actions à effectuer..." value={formData.typeDeControle} onChange={e => setFormData({...formData, typeDeControle: e.target.value})} required></textarea>
                                </div>
                                <button type="submit" disabled={isSubmitting} style={{ width: '100%', padding: '14px 16px', border: 'none', background: '#000', color: '#FFF', borderRadius: '8px', fontSize: '14px', fontWeight: 500, cursor: 'pointer', transition: '0.2s' }} onMouseEnter={e => e.currentTarget.style.background = '#27272A'} onMouseLeave={e => e.currentTarget.style.background = '#000'}>
                                    {isSubmitting ? 'Traitement...' : 'Planifier le protocole'}
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* ─── COLONNE DROITE : SUIVI & FILTRES ─── */}
                    <div style={{ background: '#FFF', borderRadius: '12px', border: '1px solid #E4E4E7', boxShadow: '0 1px 3px rgba(0,0,0,0.02)', overflow: 'hidden' }}>
                        
                        {/* Barre d'outils (Recherche & Filtres) */}
                        <div style={{ padding: '20px 24px', borderBottom: '1px solid #E4E4E7', background: '#FAFAFA', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                            <div style={{ display: 'flex', background: '#E4E4E7', padding: '4px', borderRadius: '8px', gap: '4px' }}>
                                {['TOUTES', 'HEBDOMADAIRE', 'MENSUELLE', 'TRIMESTRIELLE', 'ANNUELLE'].map(freq => (
                                    <button 
                                        key={freq} onClick={() => setFilterFreq(freq)}
                                        style={{ padding: '6px 12px', background: filterFreq === freq ? '#FFF' : 'transparent', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: filterFreq === freq ? 600 : 500, color: filterFreq === freq ? '#000' : '#71717A', cursor: 'pointer', boxShadow: filterFreq === freq ? '0 1px 2px rgba(0,0,0,0.05)' : 'none', transition: '0.2s' }}
                                    >
                                        {freq === 'TOUTES' ? 'Toutes' : freq.substring(0,3)}
                                    </button>
                                ))}
                            </div>
                            
                            <div style={{ position: 'relative', width: '280px' }}>
                                <svg style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#A1A1AA' }} width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="7" cy="7" r="6"/><path d="M11 11l4 4"/></svg>
                                <input 
                                    type="text" placeholder="Rechercher (équipement, protocole)..." 
                                    value={searchAlerte} onChange={e => setSearchAlerte(e.target.value)}
                                    style={{ width: '100%', padding: '10px 12px 10px 36px', border: '1px solid #E4E4E7', borderRadius: '8px', fontSize: '13px', outline: 'none' }}
                                />
                            </div>
                        </div>

                        {/* Liste des échéances */}
                        <div style={{ padding: '12px 24px' }}>
                            {loading ? (
                                <div style={{ padding: '40px', textAlign: 'center', color: '#71717A' }}>Analyse des registres en cours...</div>
                            ) : filteredAlertes.length === 0 ? (
                                <div style={{ padding: '60px 0', textAlign: 'center', color: '#A1A1AA' }}>
                                    <svg width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1" style={{marginBottom:'12px'}}><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6M9 16h4"/></svg>
                                    <div style={{fontSize:'15px', fontWeight:500, color:'#52525B'}}>Aucune maintenance trouvée.</div>
                                </div>
                            ) : (
                                <div style={{ display: 'grid', gap: '12px' }}>
                                    {filteredAlertes.map(alerte => {
                                        const dateEcheance = new Date(alerte.prochaineEcheance);
                                        const isUrgent = dateEcheance <= new Date(new Date().setDate(new Date().getDate() + 7)); // Urgent si < 7 jours
                                        
                                        return (
                                            <div key={alerte.idMaintenance} style={{ padding: '20px', border: '1px solid #E4E4E7', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#FFF', transition: 'border-color 0.2s' }} onMouseEnter={e => e.currentTarget.style.borderColor = '#A1A1AA'} onMouseLeave={e => e.currentTarget.style.borderColor = '#E4E4E7'}>
                                                
                                                <div style={{ flex: 1, paddingRight: '24px' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                                                        <span style={{ fontSize: '15px', fontWeight: 600, color: '#000' }}>{alerte.equipement?.nom}</span>
                                                        <span style={{ fontSize: '12px', color: '#71717A', fontFamily: "ui-monospace, monospace", background: '#F4F4F5', padding: '2px 8px', borderRadius: '4px' }}>Réf: {alerte.equipement?.reference}</span>
                                                    </div>
                                                    <div style={{ fontSize: '13px', color: '#52525B', marginBottom: '12px', lineHeight: 1.5 }}>{alerte.typeDeControle}</div>
                                                    
                                                    <div style={{ display: 'flex', gap: '12px' }}>
                                                        <span style={{ background: '#F0FDF4', color: '#16A34A', border: '1px solid #BBF7D0', padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 600 }}>{alerte.periodicite}</span>
                                                        <button onClick={() => setEditingAlerte(alerte)} style={{ background: 'transparent', border: 'none', color: '#3B82F6', fontSize: '12px', fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg> Éditer
                                                        </button>
                                                    </div>
                                                </div>
                                                
                                                <div style={{ textAlign: 'right', minWidth: '180px', borderLeft: '1px solid #E4E4E7', paddingLeft: '24px' }}>
                                                    <div style={{ fontSize: '12px', color: '#71717A', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>Prochaine échéance</div>
                                                    <div style={{ fontSize: '18px', fontWeight: 700, color: isUrgent ? '#DC2626' : '#000', marginBottom: '12px' }}>
                                                        {dateEcheance.toLocaleDateString('fr-FR')}
                                                    </div>
                                                    <button onClick={() => {
                                                        setAssigningAlerte(alerte);
                                                        setAssignData({...assignData, datePlanifiee: alerte.prochaineEcheance + "T09:00"});
                                                    }} style={{ width: '100%', background: '#000', color: '#FFF', border: 'none', padding: '8px 16px', borderRadius: '6px', fontSize: '12px', fontWeight: 500, cursor: 'pointer', transition: '0.2s' }} onMouseEnter={e => e.currentTarget.style.background = '#27272A'} onMouseLeave={e => e.currentTarget.style.background = '#000'}>
                                                        Générer O.T.
                                                    </button>
                                                </div>

                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* ══════════════════════ MODALE : ÉDITION ══════════════════════ */}
            {editingAlerte && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)', zIndex: 1050, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ background: '#FFF', borderRadius: '16px', width: '100%', maxWidth: '500px', boxShadow: '0 20px 40px rgba(0,0,0,0.1)' }}>
                        <div style={{ padding: '24px 32px', borderBottom: '1px solid #E4E4E7' }}>
                            <h3 style={{ fontSize: '20px', fontWeight: 700, margin: 0 }}>Modifier la maintenance</h3>
                            <p style={{ fontSize: '14px', color: '#71717A', margin: '4px 0 0 0' }}>{editingAlerte.equipement?.nom}</p>
                        </div>
                        <form onSubmit={handleUpdate}>
                            <div style={{ padding: '24px 32px' }}>
                                <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#52525B', marginBottom: '8px' }}>Fréquence</label>
                                    <select style={{ width: '100%', padding: '10px 14px', border: '1px solid #E4E4E7', borderRadius: '8px', fontSize: '14px' }} value={editingAlerte.periodicite} onChange={e => setEditingAlerte({...editingAlerte, periodicite: e.target.value})}>
                                        <option value="HEBDOMADAIRE">Hebdomadaire</option>
                                        <option value="MENSUELLE">Mensuelle</option>
                                        <option value="TRIMESTRIELLE">Trimestrielle</option>
                                        <option value="ANNUELLE">Annuelle</option>
                                    </select>
                                </div>
                                <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#52525B', marginBottom: '8px' }}>Prochaine échéance</label>
                                    <input type="date" style={{ width: '100%', padding: '10px 14px', border: '1px solid #E4E4E7', borderRadius: '8px', fontSize: '14px' }} value={editingAlerte.prochaineEcheance} onChange={e => setEditingAlerte({...editingAlerte, prochaineEcheance: e.target.value})} required />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#52525B', marginBottom: '8px' }}>Protocole technique</label>
                                    <textarea style={{ width: '100%', padding: '10px 14px', border: '1px solid #E4E4E7', borderRadius: '8px', fontSize: '14px', resize: 'none' }} rows="3" value={editingAlerte.typeDeControle} onChange={e => setEditingAlerte({...editingAlerte, typeDeControle: e.target.value})} required></textarea>
                                </div>
                            </div>
                            <div style={{ padding: '20px 32px', background: '#FAFAFA', borderTop: '1px solid #E4E4E7', borderRadius: '0 0 16px 16px', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                                <button type="button" onClick={() => setEditingAlerte(null)} style={{ padding: '10px 16px', background: 'transparent', border: 'none', color: '#52525B', fontWeight: 500, cursor: 'pointer' }}>Annuler</button>
                                <button type="submit" style={{ padding: '10px 20px', background: '#000', color: '#FFF', border: 'none', borderRadius: '8px', fontWeight: 500, cursor: 'pointer' }}>Sauvegarder</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ══════════════════════ MODALE : ASSIGNATION O.T. ══════════════════════ */}
            {assigningAlerte && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)', zIndex: 1050, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ background: '#FFF', borderRadius: '16px', width: '100%', maxWidth: '550px', boxShadow: '0 20px 40px rgba(0,0,0,0.1)' }}>
                        <div style={{ padding: '24px 32px', borderBottom: '1px solid #E4E4E7', background: '#FAFAFA', borderRadius: '16px 16px 0 0' }}>
                            <span style={{ fontSize: '11px', color: '#16A34A', background: '#DCFCE7', padding: '2px 8px', borderRadius: '12px', fontWeight: 600 }}>GÉNÉRATION D'ORDRE DE TRAVAIL</span>
                            <h3 style={{ fontSize: '20px', fontWeight: 700, margin: '12px 0 4px 0' }}>{assigningAlerte.equipement?.nom}</h3>
                            <p style={{ fontSize: '13px', color: '#71717A', margin: 0, lineHeight: 1.5 }}>{assigningAlerte.typeDeControle}</p>
                        </div>
                        <form onSubmit={handleAssign}>
                            <div style={{ padding: '24px 32px' }}>
                                <div style={{ marginBottom: '20px' }}>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#52525B', marginBottom: '8px' }}>Assigner à un technicien</label>
                                    <select style={{ width: '100%', padding: '12px 14px', border: '1px solid #E4E4E7', borderRadius: '8px', fontSize: '14px', outline: 'none' }} value={assignData.idTechnicien} onChange={e => setAssignData({...assignData, idTechnicien: e.target.value})} required>
                                        <option value="">Sélectionner dans l'annuaire...</option>
                                        {techniciens.map(tech => (
                                            <option key={tech.idUtilisateur} value={tech.idUtilisateur}>{tech.nom} {tech.prenom} — {tech.specialite || 'Généraliste'}</option>
                                        ))}
                                    </select>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#52525B', marginBottom: '8px' }}>Date Planifiée</label>
                                        <input type="datetime-local" style={{ width: '100%', padding: '12px 14px', border: '1px solid #E4E4E7', borderRadius: '8px', fontSize: '14px', outline: 'none' }} value={assignData.datePlanifiee} onChange={e => setAssignData({...assignData, datePlanifiee: e.target.value})} required />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#52525B', marginBottom: '8px' }}>Priorité</label>
                                        <select style={{ width: '100%', padding: '12px 14px', border: '1px solid #E4E4E7', borderRadius: '8px', fontSize: '14px', outline: 'none' }} value={assignData.priorite} onChange={e => setAssignData({...assignData, priorite: e.target.value})}>
                                            <option value="BASSE">Standard</option>
                                            <option value="NORMALE">Importante</option>
                                            <option value="HAUTE">Critique</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                            <div style={{ padding: '20px 32px', borderTop: '1px solid #E4E4E7', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                                <button type="button" onClick={() => setAssigningAlerte(null)} style={{ padding: '10px 16px', background: 'transparent', border: 'none', color: '#52525B', fontWeight: 500, cursor: 'pointer' }}>Annuler</button>
                                <button type="submit" style={{ padding: '10px 20px', background: '#000', color: '#FFF', border: 'none', borderRadius: '8px', fontWeight: 500, cursor: 'pointer' }}>Valider l'assignation</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
}