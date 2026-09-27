import { useState } from "react";
import { useNavigate } from "react-router";
import { usar_back, url_back } from "../config";

function Login() {
  //FUNCIONALIDAD JS - FUNCIONA CON CONSOLA POR EL MOMENTO
  const [rut, setRut] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();

    if (rut.trim() === "" || password.trim() === "") {
      setError("Debe ingresar rut y contrasena");
      return;
    }

    //ESTO ES PARA QUE FUNCIONE SIN AUTENTICACION
    if (!usar_back) {
      setError("");
      navigate("/menu");
      return;
    }

    //con esto fucniona con el backend
    try {
      const respuesta = await fetch(url_back + "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rut: rut, password: password }),
      });

      if (!respuesta.ok) {
        setError("rut o contraseña incorrectos");
        return;
      }

      const datos = await respuesta.json();
      localStorage.setItem("token", datos.token);
      localStorage.setItem("usuario", JSON.stringify(datos.usuario));

      setError("");
      navigate("/menu");
    } catch {
      setError("no se puede conectar al servidor");
    }
  }

  //DISENO VISUAL
  return (
    <div className="min-h-screen flex items-center justify-center">
      <form onSubmit={handleSubmit} className="p-8 w-80 border">
        <h1 className="text-2xl font-bold mb-6 text-center">Iniciar sesion</h1>
        <label className="block mb-1">RUT</label>
        <input
          type="text"
          placeholder="12345678-9"
          className="border w-full p-2 mb-4"
          value={rut}
          onChange={(e) => setRut(e.target.value)}
        />
        <label className="block mb-1">Contraseña</label>
        <input
          type="password"
          placeholder="Ingrese contraseña"
          className="border w-full p-2 mb-6"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && <p className="text-red-600 mb-4">{error}</p>}
        <button type="submit" className="border w-full p-2 hover:bg-gray-200">
          Ingresar
        </button>
      </form>
    </div>
  );
}

export default Login;
