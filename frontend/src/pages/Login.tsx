import { useState } from "react";
import { useNavigate } from "react-router";
import axios from "axios";

function Login() {
  //FUNCIONALIDAD JS - FUNCIONA CON CONSOLA POR EL MOMENTO
  const [rut, setRut] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [error, setError] = useState<string>("");
  const navigate = useNavigate();

  const validarRut = (rutAValidar: string) => {
    const valorLimpio = rutAValidar.replace(/[^0-9kK]+/g, '').toUpperCase();
    
    if (valorLimpio.length < 2) return false;

    const cuerpo = valorLimpio.slice(0, -1);
    const verificador = valorLimpio.slice(-1);

    let suma = 0;
    let multiplo = 2;

    for (let i = 1; i <= cuerpo.length; i++) {
      const index = multiplo * parseInt(cuerpo.charAt(cuerpo.length - i));
      suma += index;
      multiplo = multiplo < 7 ? multiplo + 1 : 2;
    }

    const dvEsperado = 11 - (suma % 11);
    let verificadorCalculado = dvEsperado.toString();
    
    if (dvEsperado === 11) verificadorCalculado = '0';
    if (dvEsperado === 10) verificadorCalculado = 'K';

    return verificadorCalculado === verificador;
  };
  const formatearRut = (rutCrudo: string) => {
    const valorLimpio = rutCrudo.replace(/[^0-9kK]+/g, '').toUpperCase();
    if (valorLimpio.length < 2) return valorLimpio;
    return `${valorLimpio.slice(0, -1)}-${valorLimpio.slice(-1)}`;
  };

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!rut || rut.trim() === "" || !password || password.trim() === "") {
      setError("Debe ingresar RUT y contraseña");
      return;
    }

    if (!validarRut(rut)) {
      setError("El RUT ingresado no es válido");
      return;
    }
    setError("");
    const rutFormateado = formatearRut(rut);
    try {
        const respuesta = await axios.post('http://localhost:8080/api/auth/login', { rut: rutFormateado, password });
        localStorage.setItem('token', respuesta.data.token);
        
        navigate("/productos");
    } catch (error) {
        console.error("Credenciales inválidas o RUT no encontrado");
        setError("RUT o contraseña incorrectos"); 
    }
  }


  //DISENO VISUAL
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="px-8 py-12 w-full max-w-sm border rounded-lg shadow-xl text-base text-gray-500 border-gray-200">
        <img src="/gammacolor.png" alt="Logo Pinturas Gamma Color" className="block w-60 h-auto mx-auto object-contain" />
        <div className="mt-8">
          <label className="block mb-1">RUT</label>
          <input
            type="text"
            placeholder="12345678-9" required
            className="border border-gray-300 rounded w-full p-3 mt-1 outline-blue-700"
            value={rut}
            onChange={(e) => setRut(formatearRut(e.target.value))}
          />
        </div>
        <div className="mt-8">
          <label className="block mb-1">Contraseña</label>
          <input
            type="password"
            placeholder="Ingrese contraseña" required
            className="border border-gray-300 rounded w-full p-3 mt-1 outline-blue-700"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        

        {error && (
          <p role="alert" className="mt-6 rounded-md border border-red-200 bg-red-50 px-3 py-2.5 text-sm font-medium text-red-700">
            {error}
          </p>
        )}
        <button type="submit" className="border bg-blue-700 hover:bg-blue-800 w-full p-3 transition-all text-white rounded-md mt-10 cursor-pointer">
          Ingresar
        </button>
      </form>
    </div>
  );
}

export default Login;
