import React from 'react';
import { Navigate } from 'react-router-dom';

const GuardedRoute = ({ children }) => {
    // On vérifie si le token existe dans le localStorage
    const isAuthenticated = localStorage.getItem('jwt_token') !== null;

    // S'il est connecté, on affiche le composant enfant, sinon retour au login
    return isAuthenticated ? children : <Navigate to="/login" replace />;
};

export default GuardedRoute;