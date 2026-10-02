import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import Login from "./pages/Login";
import Menu from "./pages/Menu";
import Layout from "./components/Layout";
import Productos from "./pages/Productos";
import Usuarios from "./pages/Usuarios";
import { Despacho } from "./pages/Despacho";
import { Merma } from "./pages/Merma";
import { Venta } from "./pages/Venta";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />

        <Route element={<Layout />}>
          <Route path="/menu" element={<Menu />} />
          <Route path="/productos" element={<Productos />} />
          <Route path="/usuarios" element = {<Usuarios />} />
          <Route path="/bodega/despacho" element = {<Despacho />} />
          <Route path="/bodega/mermas" element = {<Merma />} />
          <Route path="/ventas" element = {<Venta />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
