import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Composants globaux
import Login from './pages/Login';
import GuardedRoute from './components/GuardedRoute';
import PageNotifications from './pages/PageNotifications';
import Profil from './pages/Profil'; 

// Pages Administrateur
import DashboardAdmin from './pages/DashboardAdmin';
import GestionUtilisateurs from './pages/GestionUtilisateurs';
import ParametresSysteme from './pages/ParametresSysteme';

// Pages Responsable
import WelcomeResponsable from './pages/WelcomeResponsable';
import DashboardResponsable from './pages/DashboardResponsable';
import ParcInformatique from './pages/ParcInformatique';
import RapportsResponsable from './pages/RapportsResponsable';
import MaintenancePreventive from './pages/MaintenancePreventive';

// Pages Technicien
import WelcomeTechnicien from './pages/WelcomeTechnicien';
import TechnicienDashboard from './pages/TechnicienDashboard';
import InventaireTechnicien from './pages/InventaireTechnicien';
import TechnicienCalendrier from './pages/TechnicienCalendrier';

// Pages Demandeur
import WelcomeDemandeur from './pages/WelcomeDemandeur';
import DashboardDemandeur from './pages/DashboardDemandeur';
import SuiviDemandeur from './pages/SuiviDemandeur';

function App() {
  return (
    <Router>
      <Routes>
        {/* 1. AUTHENTIFICATION */}
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* 2. ADMINISTRATEUR */}
        <Route path="/admin" element={<GuardedRoute><DashboardAdmin /></GuardedRoute>} />
        <Route path="/admin/utilisateurs" element={<GuardedRoute><GestionUtilisateurs /></GuardedRoute>} />
        <Route path="/admin/systeme" element={<GuardedRoute><ParametresSysteme /></GuardedRoute>} />

        {/* 3. RESPONSABLE */}
        <Route path="/responsable" element={<GuardedRoute><WelcomeResponsable /></GuardedRoute>} />
        <Route path="/responsable/supervision" element={<GuardedRoute><DashboardResponsable /></GuardedRoute>} />
        <Route path="/responsable/parc" element={<GuardedRoute><ParcInformatique /></GuardedRoute>} />
        <Route path="/responsable/rapports" element={<GuardedRoute><RapportsResponsable /></GuardedRoute>} />
        <Route path="/responsable/preventif" element={<GuardedRoute><MaintenancePreventive /></GuardedRoute>} />

        {/* 4. TECHNICIEN */}
        <Route path="/technicien" element={<GuardedRoute><WelcomeTechnicien /></GuardedRoute>} />
        <Route path="/technicien/missions" element={<GuardedRoute><TechnicienDashboard /></GuardedRoute>} />
        <Route path="/technicien/inventaire" element={<GuardedRoute><InventaireTechnicien /></GuardedRoute>} />
        <Route path="/technicien/calendrier" element={<GuardedRoute><TechnicienCalendrier /></GuardedRoute>} />

        {/* 5. DEMANDEUR */}
        <Route path="/demandeur" element={<GuardedRoute><WelcomeDemandeur /></GuardedRoute>} />
        <Route path="/demandeur/nouveau" element={<GuardedRoute><DashboardDemandeur /></GuardedRoute>} />
        <Route path="/demandeur/suivi" element={<GuardedRoute><SuiviDemandeur /></GuardedRoute>} />

        {/* 6. GLOBALES */}
        <Route path="/notifications" element={<GuardedRoute><PageNotifications /></GuardedRoute>} />
        <Route path="/profil" element={<GuardedRoute><Profil /></GuardedRoute>} /> {/* <-- NOUVELLE ROUTE */}

        {/* 7. FALLBACK (Si URL inconnue) */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}

export default App;