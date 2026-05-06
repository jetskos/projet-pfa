import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api'; // On importe notre configuration Axios
import 'bootstrap/dist/css/bootstrap.min.css';

const Login = () => {
    const [email, setEmail] = useState('');
    const [motDePasse, setMotDePasse] = useState('');
    const [erreur, setErreur] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setErreur(''); // On réinitialise les erreurs

        try {
            // L'équivalent de notre test Postman
            const response = await api.post('/auth/login', {
                email: email,
                motDePasse: motDePasse
            });

            // Si ça marche (200 OK), on sauvegarde le Token magique dans le navigateur !
            const token = response.data.token;
            localStorage.setItem('jwt_token', token);

            // Redirection vers le tableau de bord
            navigate('/dashboard'); 

        } catch (error) {
            console.error("Erreur de connexion:", error);
            setErreur("Email ou mot de passe incorrect.");
        }
    };

    return (
        <div className="container d-flex justify-content-center align-items-center vh-100 bg-light">
            <div className="card shadow-lg p-4" style={{ width: '400px', borderRadius: '15px' }}>
                <h2 className="text-center text-primary mb-4">Connexion</h2>
                
                {erreur && <div className="alert alert-danger text-center">{erreur}</div>}

                <form onSubmit={handleLogin}>
                    <div className="mb-3">
                        <label className="form-label fw-bold">Email professionnel</label>
                        <input 
                            type="email" 
                            className="form-control" 
                            placeholder="nom@mail.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required 
                        />
                    </div>
                    <div className="mb-4">
                        <label className="form-label fw-bold">Mot de passe</label>
                        <input 
                            type="password" 
                            className="form-control" 
                            placeholder="******"
                            value={motDePasse}
                            onChange={(e) => setMotDePasse(e.target.value)}
                            required 
                        />
                    </div>
                    <button type="submit" className="btn btn-primary w-100 fw-bold">
                        Se connecter
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;