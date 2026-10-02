import { useState, useEffect } from 'react';
import api from '../config';
import PenIcon  from '../components/ui/pen-icon';
import TrashIcon from '../components/ui/trash-icon';
import { AnimatedBadge } from '../components/motion/animated-badge';
import MagnifierIcon from '../components/ui/magnifier-icon';

export interface Usuario {
    idUsuario: number;
    rut: string;
    nombreCompleto: string;
    rol : string;
    activo: boolean;
}

export default function Usuarios() {
    const [usuarios, setUsuarios] = useState<Usuario[]>([]);
    const [usuarioSeleccionado, setUsuarioSeleccionado] = useState<number | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<null | string>(null);
    const [formError, setFormError] = useState<null | string>(null);
    const [busqueda, setBusqueda] = useState<string>("");
    const [ventanaCrear, setMostrarForm] = useState<boolean>(false);
    const [ventanaEditar, setFormEditar] = useState<boolean>(false);
    const [formData, setFormData] = useState({
        rut: "",
        nombreCompleto: "",
        password: "",
        rol: ""
    });

    useEffect(() => {
        cargarUsuarios();
    }, []);

    const cargarUsuarios = async () => {
        try {
            const respuesta = await api.get('/usuarios');
            setUsuarios(respuesta.data);
            setLoading(false);
        } catch (error) {
            console.error('Error al cargar los usuarios:', error);
            setError("No se pudieron cargar los usuarios");
        }
    }
    const formatearRut = (rutCrudo: string) => {
        const valorLimpio = rutCrudo.replace(/[^0-9kK]+/g, '').toUpperCase();
        if (valorLimpio.length < 2) return valorLimpio;
        return `${valorLimpio.slice(0, -1)}-${valorLimpio.slice(-1)}`;
    };
    const validarRut = (rutAValidar: string) => {
        const valorLimpio = rutAValidar.replace(/[^0-9kK]+/g, '').toUpperCase();
        if (valorLimpio.length < 2) return false;

        const cuerpo = valorLimpio.slice(0, -1);
        const verificador = valorLimpio.slice(-1);

        let suma = 0;
        let multiplo = 2;
        for (let i = 1; i <= cuerpo.length; i++) {
            suma += multiplo * parseInt(cuerpo.charAt(cuerpo.length - i));
            multiplo = multiplo < 7 ? multiplo + 1 : 2;
        }

        const dvEsperado = 11 - (suma % 11);
        let verificadorCalculado = dvEsperado.toString();
        if (dvEsperado === 11) verificadorCalculado = '0';
        if (dvEsperado === 10) verificadorCalculado = 'K';

        return verificadorCalculado === verificador;
    }
    const abrirVentanaEditar = (usuario: Usuario) => {
        setFormError(null);
        setFormData({
            rut: usuario.rut,
            nombreCompleto: usuario.nombreCompleto,
            password: "",
            rol: usuario.rol
        });
        setFormEditar(true);
        setUsuarioSeleccionado(usuario.idUsuario);
        setMostrarForm(true);
    }
    const cerrarForm = () => {
        setFormEditar(false);
        setMostrarForm(false);
        setFormData({
            rut: "",
            nombreCompleto: "",
            password: "",
            rol: ""
        });
        setFormError(null);
        setUsuarioSeleccionado(null);
    }

    const guardarUsuario = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setFormError(null);
        
        if (!ventanaEditar && !validarRut(formData.rut)) {
            setFormError("El RUT ingresado no es válido.");
            return;
        }

        if (formData.password.length > 0 && formData.password.length < 6) {
            setFormError("La contraseña debe tener al menos 6 caracteres.");
            return;
        }

        if (!ventanaEditar && formData.password.trim() === "") {
            setFormError("La contraseña es obligatoria para usuarios nuevos.");
            return;
        }
        const rutFormateado = formatearRut(formData.rut);

        try {
            if (ventanaEditar && usuarioSeleccionado) {
                await api.put(`/usuarios/${usuarioSeleccionado}`, {
                    nombreCompleto: formData.nombreCompleto,
                    password: formData.password,
                    rol: formData.rol,
                    activo: true
                });
            } else {
                await api.post('/usuarios',{ ...formData, 
                    rut: rutFormateado});
            }
            await cargarUsuarios();
            cerrarForm();
        } catch (err) {
            console.error("Error al guardar usuario:", err);
            setFormError(`No se pudo ${ventanaEditar ? 'actualizar' : 'crear'} el usuario. Verifique los datos.`);
        }
    }
    const deshabilitarUsuario = async (idUsuario: number, activo: boolean) => {
        const confirmar = window.confirm('¿Estás seguro de que deseas ' + (activo ? 'deshabilitar' : 'habilitar') + ' esta cuenta? (El usuario ya no podrá iniciar sesión)');
        if (!confirmar) return;

        try {
            await api.put(`/usuarios/estado/${idUsuario}`);
            await cargarUsuarios(); 
        } catch (error) {
            console.error("Error al deshabilitar:", error);
            setError("No se pudo deshabilitar la cuenta.");
        }
    }
    const eliminarUsuario = async (usuario: Usuario) => {
        const confirmar = window.confirm(`¿Estás seguro de que deseas eliminar al usuario ${usuario.nombreCompleto}?`);
        if (!confirmar) return;

        try {
            await api.delete(`/usuarios/${usuario.idUsuario}`);
            setUsuarios(usuariosActuales => usuariosActuales.filter(actual => actual.idUsuario !== usuario.idUsuario));
        } catch (error) {
            console.error("Error al eliminar usuario:", error);
            setError("No se pudo eliminar el usuario.");
        }
    }
    const usuariosFiltrados = usuarios.filter(usuario => {
        const textoBusqueda = busqueda.toLowerCase();
        return usuario.nombreCompleto.toLowerCase().includes(textoBusqueda) ||
               usuario.rut.toLowerCase().includes(textoBusqueda);
    });
    if (loading) {
        return <div className='h-full min-h-0 bg-slate-50 flex items-center justify-center'>Cargando usuarios...</div>;
    }
    return(
        <div className='h-full min-h-0 bg-slate-50'>
            <div className='h-full min-h-0 max-w-6xl mx-auto bg-white shadow-sm border border-slate-200 p-6 flex flex-col'>
                <section className="mb-5 rounded-[28px] border border-slate-200 bg-slate-50 p-5 shadow-sm">
                    <h1 className="mb-4 text-2xl font-bold text-slate-800">Control de Usuarios</h1>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <div className="relative min-w-0 flex-1">
                            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                                <MagnifierIcon className="w-5 h-5 text-slate-400" />
                            </div>
                            <input
                                type="text"
                                placeholder="Buscar por RUT o nombre..."
                                className="w-full rounded-full border border-slate-300 bg-white py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                value={busqueda}
                                onChange={(e) => setBusqueda(e.target.value)}
                            />
                        </div>
                        <button
                            onClick={() => { setFormError(null); setFormEditar(false); setMostrarForm(true); }}
                            className="shrink-0 rounded-full bg-blue-600 px-5 py-2 font-medium text-white transition-colors hover:bg-blue-700"
                        >
                            + Agregar Usuario
                        </button>
                    </div>
                </section>

                {error && (
                    <div role="alert" className='bg-red-100 text-red-700 p-3 rounded mb-4'>
                        {error}
                    </div>
                )}

                {ventanaCrear && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                        <div className="bg-white p-6 rounded-md shadow-lg w-full max-w-md">
                            <h2 className="text-xl font-bold text-slate-800 mb-4">
                                {ventanaEditar ? "Editar Usuario" : "Crear Nuevo Usuario"}
                            </h2>
                            
                            <form onSubmit={guardarUsuario} className="flex flex-col gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">RUT</label>
                                    <input 
                                        type="text" 
                                        required={!ventanaEditar}
                                        disabled={ventanaEditar}
                                        placeholder="12345678-9"
                                        className="w-full border border-slate-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
                                        value={formData.rut}
                                        onChange={(e) => setFormData({...formData, rut: e.target.value})}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Nombre Completo</label>
                                    <input 
                                        type="text" 
                                        required
                                        className="w-full border border-slate-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
                                        value={formData.nombreCompleto}
                                        onChange={(e) => setFormData({...formData, nombreCompleto: e.target.value})}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Contraseña</label>
                                    <input 
                                        type="password" 
                                        required
                                        minLength={6}
                                        className="w-full border border-slate-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
                                        value={formData.password}
                                        onChange={(e) => setFormData({...formData, password: e.target.value})}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Rol</label>
                                    <select 
                                        required
                                        className="w-full border border-slate-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white"
                                        value={formData.rol}
                                        onChange={(e) => setFormData({...formData, rol: e.target.value})}
                                    >
                                        <option value="" disabled>Seleccione un rol...</option>
                                        <option value="ROLE_GERENTE">Gerente(a)</option>
                                        <option value="ROLE_JEFE_BODEGA">Jefe(a) de Bodega</option>
                                        <option value="ROLE_OPERARIO_BODEGA">Operario(a) de Bodega</option>
                                        <option value="ROLE_VENDEDOR">Vendedor(a)</option>
                                    </select>
                                </div>
                                
                                {formError && (
                                    <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2.5 text-sm font-medium text-red-700">
                                        {formError}
                                    </p>
                                )}
                                <div className="flex justify-end gap-3 mt-4">
                                    <button 
                                        type="button" 
                                        onClick={cerrarForm} 
                                        className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-md transition-colors"
                                    >
                                        Cancelar
                                    </button>
                                    <button 
                                        type="submit" 
                                        className="px-4 py-2 bg-sky-600 text-white rounded-md hover:bg-sky-700 transition-colors font-medium"
                                    >
                                        {ventanaEditar ? "Actualizar Usuario" : "Crear Nuevo Usuario"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                <div className='flex-1 min-h-0 overflow-auto'>
                    <table className='w-full text-left corder-colapse'>
                        <thead>
                            <tr className='bg-slate-100 text-slate-600 text-sm uppercase tracking-wider border-b border-slate-200'>
                                <th className="sticky top-0 z-10 bg-slate-100 py-2 px-3 font-medium">ID</th>
                                <th className="sticky top-0 z-10 bg-slate-100 py-2 px-3 font-medium">RUT</th>
                                <th className="sticky top-0 z-10 bg-slate-100 py-2 px-3 font-medium">Nombre Completo</th>
                                <th className="sticky top-0 z-10 bg-slate-100 py-2 px-3 font-medium">Rol</th>
                                <th className="sticky top-0 z-10 bg-slate-100 py-2 px-3 font-medium">Estado</th>
                                <th className="sticky top-0 z-10 bg-slate-100 py-2 px-3 font-medium text-center">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className='divide-y divide-slate-200 text-sm text-slate-700'>
                            {usuariosFiltrados.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className='text-center py-4 text-slate-500'>
                                        {usuarios.length === 0 
                                        ? "No hay usuarios registrados."
                                        : "No se encontraron usuarios que coincidan con la búsqueda."}
                                    </td>
                                </tr>
                            ) : (
                                usuariosFiltrados.map(usuario => (
                                  <tr key={usuario.idUsuario} className='hover:bg-slate-50 transition-colors'>
                                        <td className="py-2 px-3 text-slate-500">#{usuario.idUsuario}</td>
                                        <td className="py-2 px-3 font-medium">{usuario.rut}</td>
                                        <td className="py-2 px-3">{usuario.nombreCompleto}</td>
                                        <td className="py-2 px-3">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                usuario.rol === 'ROLE_GERENTE' ? 'bg-indigo-100 text-indigo-700' :
                                                usuario.rol === 'ROLE_JEFE_BODEGA' ? 'bg-purple-100 text-purple-700' :
                                                usuario.rol === 'ROLE_OPERARIO_BODEGA' ? 'bg-teal-100 text-teal-700' :
                                                'bg-blue-100 text-blue-700'
                                            }`}>
                                                {usuario.rol === 'ROLE_GERENTE' ? 'Gerente(a)' :
                                                usuario.rol === 'ROLE_JEFE_BODEGA' ? 'Jefe(a) de Bodega' :
                                                usuario.rol === 'ROLE_OPERARIO_BODEGA' ? 'Operario(a) de Bodega' :
                                                'Vendedor(a)'}
                                            </span>
                                        </td>
                                        <td className="py-2 px-3">
                                            {usuario.activo ? (
                                                <AnimatedBadge status="success" size="sm" onClick={() => deshabilitarUsuario(usuario.idUsuario, usuario.activo)}>
                                                    Activo
                                                </AnimatedBadge>
                                            ) : (
                                                <AnimatedBadge status="danger" size="sm" onClick={() => deshabilitarUsuario(usuario.idUsuario, usuario.activo)}>
                                                    Inactivo
                                                </AnimatedBadge>
                                            )}
                                        </td>
                                        <td className="py-2 px-3">
                                            <div className="flex justify-center item-center p-1.5 text-sky-600 gap-1">
                                                <button
                                                    onClick={() => abrirVentanaEditar(usuario)}
                                                    type="button" 
                                                    className="group inline-flex items-center justify-center p-1.5 text-blue-700 hover:bg-blue-100 rounded-md hover:text-blue-800 transition-colors content-center" 
                                                    title="Editar">
                                                    <PenIcon className="w-4 h-4 text-blue-500" />
                                                </button>
                                                <button
                                                    onClick={() => eliminarUsuario(usuario)}
                                                    type="button"
                                                    className="group inline-flex items-center justify-center p-1.5 text-red-500 hover:bg-red-50 rounded-md hover:text-red-700 transition-colors"
                                                    title="Eliminar usuario"
                                                    aria-label={`Eliminar usuario ${usuario.nombreCompleto}`}>
                                                    <TrashIcon className="w-4 h-4 text-red-500" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
