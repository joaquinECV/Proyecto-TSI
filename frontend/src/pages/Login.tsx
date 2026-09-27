import {useState} from 'react';
import {useNavigate} from 'react-router-dom';
import api from '../services/api';

export default function Login() {
    const [rut, setRut] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(''); 
        try {
            const response = await api.post('/auth/login', { rut, password });

            localStorage.setItem('token', response.data.token);
            navigate('/productos');
        } catch (error) {
            setError('Credenciales inválidas');
        }
    };
    return(
        <div>
            <div>
                <h2>GammaColor</h2>
                {error && (
                    <div>
                        {error}
                    </div>
                )}
                <form onSubmit={handleLogin}>
                    <div>
                        <label>RUT</label>
                        <input 
                            type="text" 
                            value={rut}
                            onChange={(e) => setRut(e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <label>Contraseña</label>
                        <input 
                            type="password" 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    <button type="submit">Ingresar</button>
                </form>
            </div>
        </div>
    );
}

