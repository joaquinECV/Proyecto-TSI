import { useState, useEffect } from 'react';
import api from '../services/api';
import { PenIcon } from '../components/ui/pen-icon';
import TrashIcon from '../components/ui/trash-icon';

export interface Producto{
    codProducto: string;
    descripcion: string;
    precio: number;
    stockActual: number;
    stockMinimo: number;
}

export default function Productos() {
        const [productos, setProductos] = useState<Producto[]>([]);
        const [loading, setLoading] = useState<boolean>(true);
        const [error, setError] = useState<null | string>(null);
        const [mostrarModal, setMostrarModal] = useState<boolean>(false);
        const [formData, setFormData] = useState({
            codProducto: '',
            descripcion: '',
            precio: '',
            stockActual: '',
            stockMinimo: ''
        });

        useEffect(() => {
            cargarProductos();
            
        }, []);
        const cargarProductos = async () => {
            try {
                const response = await api.get('/productos');
                console.log(response.data);
                setProductos(response.data);
                setLoading(false);
            } catch (err) {
                console.error(err);
                setError('No se pudieron cargar los productos. Verifica tu conexión o inicia sesión nuevamente.');
                setLoading(false);
            }
        };
        const eliminarProducto = async (codProducto: string) => {
                const confirmar = window.confirm('¿Estás seguro de que deseas eliminar este producto?');
                if (!confirmar) return;
                
                try {
                    await api.delete(`/productos/${codProducto}`);
                    setProductos(productos.filter(producto => producto.codProducto !== codProducto));
                } catch (err) {
                    console.error(err);
                    setError('No se pudo eliminar el producto. Intenta nuevamente.');
                }
        };
        const guardarProducto = async (e: React.FormEvent) => {
            e.preventDefault();
            try {
                const nuevoProducto = {
                    codProducto: formData.codProducto,
                    descripcion: formData.descripcion,
                    precio: Number(formData.precio),
                    stockActual: Number(formData.stockActual),
                    stockMinimo: Number(formData.stockMinimo)           
                };
                
                const response = await api.post('/productos', nuevoProducto);
                
                setProductos([...productos, response.data]);
                
                setMostrarModal(false);
                setFormData({ codProducto: '', descripcion: '', precio: '', stockActual: '', stockMinimo: '' });
            } catch (err) {
                console.error("Error al crear:", err);
                setError('No se pudo agregar el producto. Verifica los datos.');
            }
        };

        if  (loading) {
            return <div className='p-8 text-slate-600'>Cargando productos...</div>;
        }
    return(
        <div className='min-h-screen bg-slate-50 p-8'>
            <div className='max-w-6xl mx-auto bg-white shadow-sm border border-slate-200 p-6'>
                <div className='flex justify-between items-center mb-6'>
                    <h1 className='text-2xl font-bold text-slate-800'>Productos</h1>
                    <button 
                    onClick={()=> setMostrarModal(true)}
                    className='bg-sky-600 text-white px-4 py-2 rounded-md hover:bg-sky-700 transition-colors font-medium'
                    >
                        + Agregar Producto
                    </button>
                </div>
                {error && (
                    <div className='bg-red-100 text-red-700 p-3 rounded mb-4'>
                        {error}
                    </div>
                )}
                {/* Ventana Modal para Nuevo Producto */}
                {mostrarModal && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                        <div className="bg-white p-6 rounded-md shadow-lg w-full max-w-md">
                            <h2 className="text-xl font-bold text-slate-800 mb-4">Nuevo Producto</h2>
                            
                            <form onSubmit={guardarProducto} className="flex flex-col gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Descripción</label>
                                    <input 
                                        type="text" 
                                        required
                                        className="w-full border border-slate-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
                                        value={formData.descripcion}
                                        onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Codigo </label>
                                        <input 
                                            type="text" 
                                            required
                                            className="w-full border border-slate-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
                                            value={formData.codProducto}
                                            onChange={(e) => setFormData({...formData, codProducto: e.target.value})}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Precio</label>
                                        <input 
                                            type="number" 
                                            required
                                            min="0"
                                            className="w-full border border-slate-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
                                            value={formData.precio}
                                            onChange={(e) => setFormData({...formData, precio: e.target.value})}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Stock Actual   </label>
                                        <input 
                                            type="number" 
                                            required
                                            min="0"
                                            className="w-full border border-slate-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
                                            value={formData.stockActual}
                                            onChange={(e) => setFormData({...formData, stockActual: e.target.value})}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Stock Mínimo</label>
                                        <input 
                                            type="number" 
                                            required
                                            min="0"
                                            className="w-full border border-slate-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-sky-500"
                                            value={formData.stockMinimo}
                                            onChange={(e) => setFormData({...formData, stockMinimo: e.target.value})}
                                        />
                                    </div>
                                </div>
                                
                                <div className="flex justify-end gap-3 mt-4">
                                    <button 
                                        type="button" 
                                        onClick={() => setMostrarModal(false)} 
                                        className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-md transition-colors"
                                    >
                                        Cancelar
                                    </button>
                                    <button 
                                        type="submit" 
                                        className="px-4 py-2 bg-sky-600 text-white rounded-md hover:bg-sky-700 transition-colors font-medium"
                                    >
                                        Guardar
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
                <div className='overflow-x-auto'>
                    <table className='w-full text-left corder-colapse'>
                        <thead>
                            <tr className='bg-slate-100 text-slate-600 text-sm uppercase tracking-wider border-b border-slate-200'>
                                <th className="py-2 px-3 font-medium">ID</th>
                                <th className="py-2 px-3 font-medium">Nombre</th>
                                <th className="py-2 px-3 font-medium">Precio</th>
                                <th className="py-2 px-3 font-medium">StockActual</th>
                                <th className="py-2 px-3 font-medium">StockMínimo</th>
                                <th className="py-2 px-3 font-medium text-center">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className='divide-y divide-slate-200 text-sm text-slate-700'>
                            {productos.length === 0 ?(
                                <tr>
                                    <td className='text-center py-4 text-slate-500'>
                                        No hay productos registrados.
                                    </td>
                                </tr>
                            ) : (
                                productos.map(producto => (
                                    <tr key={producto.codProducto} className='hover:bg-slate-50 transition-colors'>
                                        <td className="py-2 px-3">{producto.codProducto}</td>
                                        <td className="py-2 px-3 font-medium">{producto.descripcion}</td>
                                        <td className="py-2 px-3">${producto.precio.toLocaleString()}</td>
                                        <td className="py-2 px-3">
                                            <span>
                                                {producto.stockActual}
                                            </span>
                                        </td>
                                        <td className="py-2 px-3">
                                            <span>
                                                {producto.stockMinimo}
                                            </span>
                                        </td>
                                        <td className="py-2 px-3">
                                            <div className="flex justify-center item-center p-1.5 text-skygap-600">
                                                <button
                                                type="button" 
                                                className="group inline-flex items-center justify-center p-1.5 text-sky-600 hover:bg-sky-100 rounded-md hover:text-sky-800 transition-colors content-center" 
                                                title="Editar">
                                                    <PenIcon className="w-4 h-4 text-sky-500" />
                                                </button>
                                                <button 
                                                onClick={() => eliminarProducto(producto.codProducto)}
                                                type="button" 
                                                className="group inline-flex items-center justify-center p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors" 
                                                title="Eliminar">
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