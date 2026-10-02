import { useState, useEffect } from 'react';
import api from '../config';
import PenIcon  from '../components/ui/pen-icon';
import TrashIcon from '../components/ui/trash-icon';
import MagnifierIcon from '../components/ui/magnifier-icon';

export interface Producto{
    codProducto: string;
    descripcion: string;
    idCategoria?: number;
    nombreCategoria?: string;
    precio: number;
    stockActual: number;
    stockMinimo: number;
}

export interface Categoria{
    idCategoria: number;
    nombre: string;
}

export default function Productos() {
        const [sortConfig, setSortConfig] = useState<{ key: keyof Producto | null; direction: 'asc' | 'desc' }>({ 
            key: null, 
            direction: 'asc' 
        });
        const [productos, setProductos] = useState<Producto[]>([]);
        const [categorias, setCategorias] = useState<Categoria[]>([]);
        const [loading, setLoading] = useState<boolean>(true);
        const [error, setError] = useState<null | string>(null);
        const [formError, setFormError] = useState<null | string>(null);
        const [ventanaCrear, setMostrarModal] = useState<boolean>(false);
        const [ventanaEditar, setVentanaEditar] = useState<boolean>(false);
        const [codProductoOriginal, setCodProductoOriginal] = useState<string | null>(null);
        const [busqueda , setBusqueda] = useState<string>('');
        const [categoriaFiltro, setCategoriaFiltro] = useState<string>('');
        const [formData, setFormData] = useState({
            codProducto: '',
            descripcion: '',
            idCategoria: '',
            precio: '',
            stockActual: '',
            stockMinimo: ''
        });

        useEffect(() => {
            cargarProductos();
            cargarCategorias();
            
        }, []);
        const cargarProductos = async () => {
            try {
                const respuesta = await api.get('/productos'); 
                setProductos(respuesta.data);
                setLoading(false);
            } catch (error) {
                console.error("Error al cargar productos:", error);
                setError("No se pudieron cargar los productos");
                setLoading(false); 
            }
        };
        const cargarCategorias = async () => {
            try {
            const respuesta = await api.get('/catalogos/categorias-producto');
            setCategorias(respuesta.data);
        } catch (error) {
            console.error("Error al cargar categorías:", error);
        }
        }
        const solicitarOrdenamiento = (key: keyof Producto) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
        }
        
        const eliminarProducto = async (cod_producto: string) => {
            const confirmar = window.confirm('¿Estás seguro de que deseas eliminar este producto?');
            if (!confirmar) return;
            try {
                await api.delete(`/productos/${cod_producto}`);
                setProductos(productos.filter(producto => producto.codProducto !== cod_producto));
                
            } catch (error) {
                console.error("Error al eliminar el producto:", error);
                setError("No se pudo eliminar el producto. Intenta nuevamente.");
            }
        };
        const abrirVentanaEditar = (producto: Producto) => {
            setFormError(null);
            setCodProductoOriginal(producto.codProducto);
            setFormData({
                codProducto: producto.codProducto,
                descripcion: producto.descripcion,
                idCategoria: producto.idCategoria ? producto.idCategoria.toString() : '',
                precio: producto.precio.toString(),
                stockActual: producto.stockActual.toString(),
                stockMinimo: producto.stockMinimo.toString()
            });
            setVentanaEditar(true);
            setMostrarModal(true);
        };
        const cerrarModal = () => {
            setMostrarModal(false);
            setVentanaEditar(false);
            setCodProductoOriginal(null);
            setFormData({
                codProducto: '', 
                descripcion: '', 
                idCategoria: '', 
                precio: '', 
                stockActual: '',
                stockMinimo: ''
        });
            setFormError(null);
        };
        const guardarProducto = async (e: React.FormEvent) => {
            e.preventDefault();
            setFormError(null);
            const codigoIngresado = formData.codProducto.trim().toLowerCase();
            const codigoDuplicado = productos.some(
                producto => producto.codProducto.trim().toLowerCase() === codigoIngresado
                    && producto.codProducto !== codProductoOriginal,
            );

            if (codigoDuplicado) {
                setFormError("Ya existe un producto con ese código.");
                return;
            }

            try {
                const productoProcesado = {
                    codProducto: formData.codProducto,
                    descripcion: formData.descripcion,
                    idCategoria: Number(formData.idCategoria),
                    precio: Number(formData.precio),
                    stockActual : Number(formData.stockActual),
                    stockMinimo: Number(formData.stockMinimo)           
                };
                
                if (ventanaEditar) {
                    const response = await api.put(`/productos/${productoProcesado.codProducto}`, productoProcesado);
                    setProductos(productos.map(p => p.codProducto === productoProcesado.codProducto ? response.data : p));
                } else {
                    const response = await api.post('/productos', productoProcesado);
                    setProductos([...productos, response.data]);
                }
                await cargarProductos();
                cerrarModal();
            } catch (err) {
                console.error("Error al procesar:", err);
                setFormError(`No se pudo ${ventanaEditar ? 'actualizar' : 'agregar'} el producto. Verifica los datos.`);
            }
        }

        const productosFiltrados = productos.filter(producto => {
            const textoBusqueda = busqueda.toLowerCase();
            const coincideBusqueda = producto.codProducto.toLowerCase().includes(textoBusqueda) || producto.descripcion.toLowerCase().includes(textoBusqueda);
            const coincideCategoria = categoriaFiltro ? producto.idCategoria?.toString() === categoriaFiltro : true;
            return coincideBusqueda && coincideCategoria;
        });
        const productosOrdenados = [...productosFiltrados].sort((a, b) => {
            if (!sortConfig.key) return 0;
            
            const valorA = a[sortConfig.key];
            const valorB = b[sortConfig.key];
            if (valorA === undefined || valorA === null) return 1;
            if (valorB === undefined || valorB === null) return -1;
            if (valorA < valorB) return sortConfig.direction === 'asc' ? -1 : 1;
            if (valorA > valorB) return sortConfig.direction === 'asc' ? 1 : -1;
            return 0;
        })
        const renderHeader = (label: string, key: keyof Producto) => (
            <th 
                className="sticky top-0 z-10 bg-slate-100 py-2 px-3 font-medium text-center hover:bg-slate-200 cursor-pointer transition-colors"
                onClick={() => solicitarOrdenamiento(key)}
            >
                <div className="flex items-center gap-1">
                    {label}
                    <span className="text-[10px] text-slate-400">
                        {sortConfig.key === key ? (sortConfig.direction === 'asc' ? '▲' : '▼') : '↕'}
                    </span>
                </div>
            </th>
        );

        if  (loading) {
            return <div className='p-8 text-slate-600'>Cargando productos...</div>;
        }
    return(
        <div className='h-full min-h-0 bg-slate-50'>
            <div className='h-full min-h-0 max-w-6xl mx-auto bg-white shadow-sm border border-slate-200 p-6 flex flex-col'>
                <section className="mb-5 rounded-[28px] border border-slate-200 bg-slate-50 p-5 shadow-sm">
                    <h1 className="mb-4 text-2xl font-bold text-slate-800">Productos</h1>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <div className="relative min-w-0 flex-1">
                            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                                <MagnifierIcon className="h-5 w-5 text-slate-400" />
                            </div>
                            <input
                                type="text"
                                placeholder="Buscar por código o nombre..."
                                className="w-full rounded-full border border-slate-300 bg-white py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                value={busqueda}
                                onChange={(e) => setBusqueda(e.target.value)}
                            />
                        </div>
                        <div className="w-full sm:w-64 sm:shrink-0">
                            <select
                                className="w-full rounded-full border border-slate-300 bg-white py-2 px-4 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                value={categoriaFiltro}
                                onChange={(e) => setCategoriaFiltro(e.target.value)}
                            >
                                <option value="">Todas las categorías</option>
                                {categorias.map(categoria => (
                                    <option key={categoria.idCategoria} value={categoria.idCategoria}>
                                        {categoria.nombre}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <button
                            onClick={()=> { setFormError(null); setCodProductoOriginal(null); setMostrarModal(true); }}
                            className="shrink-0 rounded-full bg-blue-600 px-5 py-2 font-medium text-white transition-colors hover:bg-blue-800"
                        >
                            + Agregar Producto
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
                            <h2 className="text-xl font-bold text-slate-800 mb-4">Nuevo Producto</h2>
                            
                            <form onSubmit={guardarProducto} className="flex flex-col gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Descripción</label>
                                    <input 
                                        type="text" 
                                        required
                                        className="w-full border border-slate-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        value={formData.descripcion}
                                        onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Categoría</label>
                                    <select 
                                        required
                                        className="w-full border border-slate-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                        value={formData.idCategoria}
                                        onChange={(e) => setFormData({...formData, idCategoria: e.target.value})}
                                    >
                                        <option value="" disabled>Seleccione una categoría...</option>
                                        {categorias.map(categoria => (
                                            <option key={categoria.idCategoria} value={categoria.idCategoria}>
                                                {categoria.nombre}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Codigo </label>
                                        <input 
                                            type="text" 
                                            required
                                            className="w-full border border-slate-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                                            className="w-full border border-slate-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                                            className="w-full border border-slate-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                                            className="w-full border border-slate-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            value={formData.stockMinimo}
                                            onChange={(e) => setFormData({...formData, stockMinimo: e.target.value})}
                                        />
                                    </div>
                                </div>
                                
                                {formError && (
                                    <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2.5 text-sm font-medium text-red-700">
                                        {formError}
                                    </p>
                                )}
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
                                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-800 transition-colors font-medium"
                                    >
                                        Guardar
                                    </button>
                                </div>
                            </form>
                            
                        </div>
                    </div>
                )}
                <div className='flex-1 min-h-0 overflow-auto'>
                    <table className='w-full table-fixed border-collapse text-left'>
                        <thead>
                            <tr className='bg-slate-100 text-slate-600 text-sm uppercase tracking-wider border-b border-slate-200'>
                                {renderHeader('Código', 'codProducto')}
                                {renderHeader('Nombre', 'descripcion')}
                                {renderHeader('Categoría', 'nombreCategoria')}
                                {renderHeader('Precio', 'precio')}
                                {renderHeader('Stock Actual', 'stockActual')}
                                {renderHeader('Stock Mínimo', 'stockMinimo')}
                                <th className="sticky top-0 z-10 bg-slate-100 py-2 px-3 font-medium text-center">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className='divide-y divide-slate-200 text-sm text-slate-700'>
                            {productosFiltrados.length === 0 ?(
                                <tr>
                                    <td colSpan={7} className='text-center py-4 text-slate-500'>
                                        {productos.length === 0 
                                        ? "No hay productos disponibles."
                                        : "No se encontraron productos que coincidan con la búsqueda."}
                                    </td>
                                </tr>
                            ) : (
                                productosOrdenados.map(producto => (
                                  <tr key={producto.codProducto} className='hover:bg-slate-50 transition-colors'>
                                        <td className="py-2 px-3">{producto.codProducto}</td>
                                        <td className="py-2 px-3 font-medium">{producto.descripcion}</td>
                                        <td className="py-2 px-3">{producto.nombreCategoria || 'Sin Categoria'} </td>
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
                                                onClick={() => abrirVentanaEditar(producto)}
                                                type="button" 
                                                className="group inline-flex items-center justify-center p-1.5 text-blue-600 hover:bg-blue-100 rounded-md hover:text-blue-800 transition-colors content-center" 
                                                title="Editar">
                                                    <PenIcon className="w-4 h-4 text-blue-600" />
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