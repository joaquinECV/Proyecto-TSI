import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";
import Login from './pages/Login';
import Productos from './pages/Productos';

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/productos" element={<Productos />} />
                <Route path="*" element={<Navigate replace to="/login"/>} />
            </Routes>
        </BrowserRouter>
    );
}