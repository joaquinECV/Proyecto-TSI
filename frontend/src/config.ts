import axios from "axios";

//ESTO SOLO SIRVE PARA IR MODIFICANDO SIN NECESIDAD DE BACKEND


const api = axios.create({
    baseURL: 'http://localhost:8080/api',
});

api.interceptors.request.use(config => {
    const token = localStorage.getItem('token');
    if(token){
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
    },
    (error) => {
    return Promise.reject(error);
    }
);
export default api;
