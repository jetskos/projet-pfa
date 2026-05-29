import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Composants globaux
import Login from './pages/Login';
import GuardedRoute from './components/GuardedRoute';

// Pages Demandeur
import DashboardDemandeur from './pages/DashboardDemandeur';

// Pages Technicien
import TechnicienDashboard from './pages/TechnicienDashboard';
import TechnicienCalendrier from './pages/TechnicienCalendrier';
import InventaireTechnicien from './pages/InventaireTechnicien';

// Pages Responsable
import DashboardResponsable from './pages/DashboardResponsable';
import ParcInformatique from './pages/ParcInformatique';
import RapportsResponsable from './pages/RapportsResponsable';
import MaintenancePreventive from './pages/MaintenancePreventive';
import SuiviDemandeur from './pages/SuiviDemandeur';

function App() {
  return (
    <Router>
      <Routes>
        {/* Page de connexion */}
        <Route path="/login" element={<Login />} />
        
        {/* Routes Demandeur */}
        <Route path="/demandeur" element={
            <GuardedRoute><DashboardDemandeur /></GuardedRoute>
        } />

        {/* Routes Technicien */}
        <Route path="/technicien" element={
            <GuardedRoute><TechnicienDashboard /></GuardedRoute>
        } />
        <Route path="/technicien/calendrier" element={
            <GuardedRoute><TechnicienCalendrier /></GuardedRoute>
        } />
        <Route path="/technicien/inventaire" element={
            <GuardedRoute><InventaireTechnicien /></GuardedRoute>
        } />

        {/* Routes Responsable */}
        <Route path="/responsable" element={
            <GuardedRoute><DashboardResponsable /></GuardedRoute>
        } />
        <Route path="/responsable/parc" element={
            <GuardedRoute><ParcInformatique /></GuardedRoute>
        } />
        <Route path="/responsable/rapports" element={
            <GuardedRoute><RapportsResponsable /></GuardedRoute>
        } />
        <Route path="/responsable/preventif" element={
            <GuardedRoute><MaintenancePreventive /></GuardedRoute>
        } />
        <Route path="/demandeur/historique" element={
            <GuardedRoute><SuiviDemandeur /></GuardedRoute>
        } />
        

        {/* Redirection si la page n'existe pas */}
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;