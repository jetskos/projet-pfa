import axios from 'axios';

// On crée une instance Axios pointant vers notre Spring Boot
const api = axios.create({
    baseURL: 'http://localhost:8080/api',
});

// L'intercepteur : Il s'exécute avant chaque requête envoyée au serveur.
// Il cherche le "bracelet VIP" dans la mémoire du navigateur et l'attache.
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('jwt_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

export default api;