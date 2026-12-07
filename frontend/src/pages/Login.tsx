import { useState } from 'react';
import { useNavigate } from 'react-router';
import axios from 'axios';
import api from '../config';

const extraerMensajeError = (err: unknown, fallback: string): string => {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data;
    if (typeof data === 'string' && data.trim()) return data;
    if (data && typeof data === 'object') {
      if (typeof data.mensaje === 'string' && data.mensaje.trim()) return data.mensaje;
      if (typeof data.message === 'string' && data.message.trim()) return data.message;
    }
  }
  return fallback;
};

function Login() {
  const [rut, setRut] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [cargando, setCargando] = useState<boolean>(false);
  const navigate = useNavigate();

  const validarRut = (rutAValidar: string) => {
    const valorLimpio = rutAValidar.replace(/[^0-9kK]+/g, '').toUpperCase();
    if (valorLimpio.length < 2) return false;

    const cuerpo = valorLimpio.slice(0, -1);
    const verificador = valorLimpio.slice(-1);

    let suma = 0;
    let multiplo = 2;

    for (let i = 1; i <= cuerpo.length; i++) {
      const index = multiplo * parseInt(cuerpo.charAt(cuerpo.length - i), 10);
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

    if (!rut || rut.trim() === '' || !password || password.trim() === '') {
      setError('Debe ingresar RUT y contraseña');
      return;
    }

    if (!validarRut(rut)) {
      setError('El RUT ingresado no es válido');
      return;
    }

    setError('');
    setCargando(true);
    const rutFormateado = formatearRut(rut);

    try {
      const respuesta = await api.post('/auth/login', {
        rut: rutFormateado,
        password,
      });
      localStorage.setItem('token', respuesta.data.token);
      localStorage.setItem('usuario', JSON.stringify(respuesta.data.usuario));
      navigate('/menu');
    } catch (err) {
      setError(extraerMensajeError(err, 'RUT o contraseña incorrectos'));
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50">
      <form
        onSubmit={handleSubmit}
        className="px-8 py-12 w-full max-w-sm border rounded-xl bg-white shadow-xl text-base text-gray-600 border-gray-200"
      >
        <img
          src="/gammacolor.png"
          alt="Logo Pinturas Gamma Color"
          className="block w-60 h-auto mx-auto object-contain"
        />
        <div className="mt-8">
          <label className="block mb-1 font-medium text-slate-700">RUT</label>
          <input
            type="text"
            placeholder="12345678-9"
            required
            className="border border-gray-300 rounded-lg w-full p-3 mt-1 outline-blue-700"
            value={rut}
            onChange={(e) => setRut(formatearRut(e.target.value))}
          />
        </div>
        <div className="mt-6">
          <label className="block mb-1 font-medium text-slate-700">Contraseña</label>
          <input
            type="password"
            placeholder="Ingrese contraseña"
            required
            className="border border-gray-300 rounded-lg w-full p-3 mt-1 outline-blue-700"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        {error && (
          <p
            role="alert"
            className="mt-6 rounded-md border border-red-200 bg-red-50 px-3 py-2.5 text-sm font-medium text-red-700"
          >
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={cargando}
          className="bg-blue-700 hover:bg-blue-800 disabled:opacity-60 w-full p-3 transition-all text-white font-semibold rounded-lg mt-8 cursor-pointer"
        >
          {cargando ? 'Ingresando...' : 'Ingresar'}
        </button>
      </form>
    </div>
  );
}

export default Login;