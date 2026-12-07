import { useState, useEffect, useMemo } from 'react';
import { useOutletContext } from 'react-router';
import api from '../config';
import { useAuth } from '../context/AuthContext';
import { extraerMensajeError } from '../lib/errors';
import PenIcon from '../components/ui/pen-icon';
import TrashIcon from '../components/ui/trash-icon';
import MagnifierIcon from '../components/ui/magnifier-icon';
import { AnimatedBadge } from '../components/motion/animated-badge';
import {
  Categoria,
  ColorPantone,
  Formato,
  Producto,
  TipoPintura,
  TipoProducto,
} from '../types/ventas';

export default function Productos() {
  const { usuario } = useAuth();
  const [sortConfig, setSortConfig] = useState<{
    key: keyof Producto | null;
    direction: 'asc' | 'desc';
  }>({
    key: null,
    direction: 'asc',
  });

  const [productos, setProductos] = useState<Producto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [tiposProducto, setTiposProducto] = useState<TipoProducto[]>([]);
  const [formatos, setFormatos] = useState<Formato[]>([]);
  const [pantones, setPantones] = useState<ColorPantone[]>([]);
  const [tiposPintura, setTiposPintura] = useState<TipoPintura[]>([]);

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [ventanaModal, setVentanaModal] = useState<boolean>(false);
  const [productoEditando, setProductoEditando] = useState<Producto | null>(null);
  const [codigoPreview, setCodigoPreview] = useState<string>('');

  const [busqueda, setBusqueda] = useState<string>('');
  const [categoriaFiltro, setCategoriaFiltro] = useState<string>('');
  const [soloStockCritico, setSoloStockCritico] = useState<boolean>(false);
  const { sidebarOpen } = useOutletContext<{ sidebarOpen: boolean }>();

  const [formData, setFormData] = useState({
    descripcion: '',
    idCategoria: '',
    idTipoProducto: '',
    idTipoPintura: '',
    idFormato: '',
    idPantone: '',
    precio: '',
    stockActual: '',
    stockMinimo: '',
  });

  const puedeGestionarProductos =
    usuario?.rol === 'ROLE_GERENTE' || usuario?.rol === 'ROLE_JEFE_BODEGA';

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const [resProd, resCat, resTipos, resTiposPintura, resFmt, resPan] = await Promise.all([
        api.get<Producto[]>('/productos'),
        api.get<Categoria[]>('/catalogos/categorias-producto'),
        api.get<TipoProducto[]>('/catalogos/tipos-producto'),
        api.get<TipoPintura[]>('/catalogos/tipos-pintura'),
        api.get<Formato[]>('/catalogos/formatos'),
        api.get<ColorPantone[]>('/catalogos/pantones'),
      ]);
      setProductos(resProd.data);
      setCategorias(resCat.data);
      setTiposProducto(resTipos.data);
      setTiposPintura(resTiposPintura.data);
      setFormatos(resFmt.data);
      setPantones(resPan.data);
    } catch (err) {
      setError(extraerMensajeError(err, 'No se pudieron cargar los productos y catálogos'));
    } finally {
      setLoading(false);
    }
  };

  const categoriaSeleccionada = useMemo(
    () => categorias.find((c) => String(c.idCategoria) === formData.idCategoria) ?? null,
    [categorias, formData.idCategoria]
  );

  const esCategoriaPintura = useMemo(
    () => (categoriaSeleccionada?.nombre ?? '').toLowerCase().includes('pintura'),
    [categoriaSeleccionada]
  );

  useEffect(() => {
    if (!ventanaModal || !formData.idCategoria) {
      setCodigoPreview('');
      return;
    }

    if (productoEditando) {
      const mismaClasificacion =
        String(productoEditando.idCategoria ?? '') === formData.idCategoria &&
        String(productoEditando.idTipoProducto ?? '') === formData.idTipoProducto &&
        String(productoEditando.idFormato ?? '') === formData.idFormato &&
        String(productoEditando.idPantone ?? '') === formData.idPantone;

      if (mismaClasificacion) {
        setCodigoPreview(productoEditando.codProducto);
        return;
      }
    }

    let cancelado = false;
    api
      .get<{ codProducto: string }>('/productos/preview-codigo', {
        params: {
          idCategoria: Number(formData.idCategoria),
          ...(formData.idTipoProducto ? { idTipoProducto: Number(formData.idTipoProducto) } : {}),
          ...(formData.idFormato ? { idFormato: Number(formData.idFormato) } : {}),
          ...(formData.idPantone ? { idPantone: Number(formData.idPantone) } : {}),
        },
      })
      .then((res) => {
        if (!cancelado) setCodigoPreview(res.data.codProducto);
      })
      .catch(() => {
        if (!cancelado) setCodigoPreview('');
      });

    return () => {
      cancelado = true;
    };
  }, [
    ventanaModal,
    productoEditando,
    formData.idCategoria,
    formData.idTipoProducto,
    formData.idFormato,
    formData.idPantone,
  ]);

  const tiposFiltrados = useMemo(() => {
    if (!formData.idCategoria) return tiposProducto;
    const catId = Number(formData.idCategoria);
    return tiposProducto.filter((t) => !t.categoria || t.categoria.idCategoria === catId);
  }, [tiposProducto, formData.idCategoria]);

  const solicitarOrdenamiento = (key: keyof Producto) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const eliminarProducto = async (producto: Producto) => {
    const confirmar = window.confirm(
      `¿Estás seguro de que deseas eliminar "${producto.descripcion}" (${producto.codProducto})?`
    );
    if (!confirmar) return;
    try {
      await api.delete(`/productos/${producto.idProducto}`);
      setProductos((prev) => prev.filter((p) => p.idProducto !== producto.idProducto));
    } catch (err) {
      setError(extraerMensajeError(err, 'No se pudo eliminar el producto. Intenta nuevamente.'));
    }
  };

  const abrirVentanaCrear = () => {
    setFormError(null);
    setProductoEditando(null);
    setFormData({
      descripcion: '',
      idCategoria: '',
      idTipoProducto: '',
      idTipoPintura: '',
      idFormato: '',
      idPantone: '',
      precio: '',
      stockActual: '',
      stockMinimo: '',
    });
    setVentanaModal(true);
  };

  const abrirVentanaEditar = (producto: Producto) => {
    setFormError(null);
    setProductoEditando(producto);
    setFormData({
      descripcion: producto.descripcion,
      idCategoria: producto.idCategoria ? producto.idCategoria.toString() : '',
      idTipoProducto: producto.idTipoProducto ? producto.idTipoProducto.toString() : '',
      idTipoPintura: producto.idTipoPintura ? producto.idTipoPintura.toString() : '',
      idFormato: producto.idFormato ? producto.idFormato.toString() : '',
      idPantone: producto.idPantone ? producto.idPantone.toString() : '',
      precio: producto.precio.toString(),
      stockActual: producto.stockActual.toString(),
      stockMinimo: producto.stockMinimo.toString(),
    });
    setVentanaModal(true);
  };

  const cerrarModal = () => {
    setVentanaModal(false);
    setProductoEditando(null);
    setCodigoPreview('');
    setFormError(null);
  };

  const guardarProducto = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formData.idCategoria) {
      setFormError('Debes seleccionar una categoría para el producto.');
      return;
    }

    if (esCategoriaPintura && !formData.idTipoPintura) {
      setFormError('Debes asignar un tipo de pintura para los productos de esta categoría.');
      return;
    }

    try {
      const productoProcesado = {
        descripcion: formData.descripcion.trim(),
        idCategoria: Number(formData.idCategoria),
        idTipoProducto: formData.idTipoProducto ? Number(formData.idTipoProducto) : null,
        idTipoPintura:
          esCategoriaPintura && formData.idTipoPintura
            ? Number(formData.idTipoPintura)
            : null,
        idFormato: formData.idFormato ? Number(formData.idFormato) : null,
        idPantone: formData.idPantone ? Number(formData.idPantone) : null,
        precio: Number(formData.precio),
        stockActual: productoEditando
          ? productoEditando.stockActual
          : Number(formData.stockActual),
        stockMinimo: Number(formData.stockMinimo),
      };

      if (productoEditando) {
        const response = await api.put<Producto>(
          `/productos/${productoEditando.idProducto}`,
          productoProcesado
        );
        setProductos((prev) =>
          prev.map((p) => (p.idProducto === productoEditando.idProducto ? response.data : p))
        );
      } else {
        const response = await api.post<Producto>('/productos', productoProcesado);
        setProductos((prev) => [...prev, response.data]);
      }
      cerrarModal();
    } catch (err) {
      setFormError(
        extraerMensajeError(
          err,
          `No se pudo ${productoEditando ? 'actualizar' : 'agregar'} el producto. Verifica los datos.`
        )
      );
    }
  };

  const cantidadStockCritico = useMemo(
    () => productos.filter((p) => p.stockActual <= p.stockMinimo).length,
    [productos]
  );

  const productosFiltrados = productos.filter((producto) => {
    const textoBusqueda = busqueda.toLowerCase();
    const coincideBusqueda =
      producto.codProducto.toLowerCase().includes(textoBusqueda) ||
      producto.descripcion.toLowerCase().includes(textoBusqueda);
    const coincideCategoria = categoriaFiltro
      ? producto.idCategoria?.toString() === categoriaFiltro
      : true;
    const coincideStock = soloStockCritico
      ? producto.stockActual <= producto.stockMinimo
      : true;
    return coincideBusqueda && coincideCategoria && coincideStock;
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
  });

  const renderHeader = (label: string, key: keyof Producto) => (
    <th
      className="sticky top-0 z-10 bg-slate-100 py-2 px-3 font-medium text-center hover:bg-slate-200 cursor-pointer transition-colors"
      onClick={() => solicitarOrdenamiento(key)}
    >
      <div className="flex items-center justify-center gap-1">
        {label}
        <span className="text-[10px] text-slate-400">
          {sortConfig.key === key ? (sortConfig.direction === 'asc' ? '▲' : '▼') : '↕'}
        </span>
      </div>
    </th>
  );

  const renderBadgeStock = (stockActual: number, stockMinimo: number) => {
    if (stockActual === 0) {
      return (
        <AnimatedBadge status="danger" size="sm">
          Sin stock
        </AnimatedBadge>
      );
    }
    if (stockActual <= stockMinimo) {
      return (
        <AnimatedBadge status="warning" size="sm">
          {stockActual}
        </AnimatedBadge>
      );
    }
    return (
      <AnimatedBadge status="success" size="sm">
        {stockActual}
      </AnimatedBadge>
    );
  };

  if (loading) {
    return <div className="p-8 text-slate-600">Cargando productos...</div>;
  }

  return (
    <div className="h-full min-h-0 bg-slate-50">
      <div
        className={`mx-auto flex h-full min-h-0 rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition-[max-width] duration-300 sm:p-4 ${
          sidebarOpen ? 'max-w-6xl' : 'max-w-none'
        } flex-col`}
      >
        <section className="mb-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 shadow-sm sm:mb-5 sm:rounded-[28px] sm:p-5">
          <h1 className="mb-4 text-xl font-bold text-slate-800 sm:text-2xl">Productos</h1>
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
                {categorias.map((categoria) => (
                  <option key={categoria.idCategoria} value={categoria.idCategoria}>
                    {categoria.nombre}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => setSoloStockCritico((prev) => !prev)}
              className={`rounded-full px-4 py-2 text-sm font-medium border transition-colors cursor-pointer sm:shrink-0 ${
                soloStockCritico
                  ? 'border-[var(--color-brand-secondary)] bg-[var(--color-brand-secondary)] text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              Stock Crítico ({cantidadStockCritico})
            </button>
            {puedeGestionarProductos && (
              <button
                onClick={abrirVentanaCrear}
                className="shrink-0 rounded-full bg-blue-600 px-5 py-2 font-medium text-white transition-colors hover:bg-blue-800 cursor-pointer"
              >
                + Agregar Producto
              </button>
            )}
          </div>
        </section>

        {error && (
          <div role="alert" className="bg-red-100 text-red-700 p-3 rounded mb-4">
            {error}
          </div>
        )}

        {ventanaModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4">
            <div className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-4 shadow-lg sm:p-6">
              <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="text-xl font-bold text-slate-800">
                  {productoEditando ? 'Editar Producto' : 'Nuevo Producto'}
                </h2>
                {codigoPreview && (
                  <span className="font-mono text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-1 rounded-md">
                    SKU: {codigoPreview}
                  </span>
                )}
              </div>

              <form onSubmit={guardarProducto} className="flex flex-col gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Descripción *
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full border border-slate-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.descripcion}
                    onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Categoría *
                    </label>
                    <select
                      required
                      className="w-full border border-slate-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                      value={formData.idCategoria}
                      onChange={(e) => {
                        const nuevaCatId = e.target.value;
                        const nuevaCat = categorias.find(
                          (c) => String(c.idCategoria) === nuevaCatId
                        );
                        const sigueSiendoPintura = (nuevaCat?.nombre ?? '')
                          .toLowerCase()
                          .includes('pintura');

                        setFormData({
                          ...formData,
                          idCategoria: nuevaCatId,
                          idTipoProducto: '',
                          idTipoPintura: sigueSiendoPintura ? formData.idTipoPintura : '',
                        });
                      }}
                    >
                      <option value="" disabled>
                        Seleccione categoría...
                      </option>
                      {categorias.map((categoria) => (
                        <option key={categoria.idCategoria} value={categoria.idCategoria}>
                          {categoria.nombre}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Tipo de Producto
                    </label>
                    <select
                      className="w-full border border-slate-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                      value={formData.idTipoProducto}
                      onChange={(e) =>
                        setFormData({ ...formData, idTipoProducto: e.target.value })
                      }
                    >
                      <option value="">Sin especificar</option>
                      {tiposFiltrados.map((tipo) => (
                        <option key={tipo.idTipoProducto} value={tipo.idTipoProducto}>
                          {tipo.nombre}
                        </option>
                      ))}
                    </select>
                  </div>

                  {esCategoriaPintura && (
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        Tipo de Pintura *
                      </label>
                      <select
                        required
                        className="w-full border border-slate-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                        value={formData.idTipoPintura}
                        onChange={(e) =>
                          setFormData({ ...formData, idTipoPintura: e.target.value })
                        }
                      >
                        <option value="" disabled>
                          Seleccione tipo de pintura...
                        </option>
                        {tiposPintura.map((tp) => (
                          <option key={tp.idTipoPintura} value={tp.idTipoPintura}>
                            {tp.nombre}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Formato / Envase
                    </label>
                    <select
                      className="w-full border border-slate-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                      value={formData.idFormato}
                      onChange={(e) => setFormData({ ...formData, idFormato: e.target.value })}
                    >
                      <option value="">Sin especificar</option>
                      {formatos.map((fmt) => (
                        <option key={fmt.idFormato} value={fmt.idFormato}>
                          {fmt.nombre} ({fmt.codigo})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Color Pantone
                    </label>
                    <select
                      className="w-full border border-slate-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                      value={formData.idPantone}
                      onChange={(e) => setFormData({ ...formData, idPantone: e.target.value })}
                    >
                      <option value="">Sin color / Transparente</option>
                      {pantones.map((pan) => (
                        <option key={pan.idPantone} value={pan.idPantone}>
                          {pan.nombre} ({pan.hex})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Precio *
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      className="w-full border border-slate-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={formData.precio}
                      onChange={(e) => setFormData({ ...formData, precio: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Stock Actual {productoEditando ? '' : '*'}
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      readOnly={Boolean(productoEditando)}
                      aria-readonly={Boolean(productoEditando)}
                      className={`w-full rounded-md border border-slate-300 p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        productoEditando
                          ? 'cursor-not-allowed bg-slate-100 text-slate-500'
                          : 'bg-white'
                      }`}
                      value={
                        productoEditando
                          ? productoEditando.stockActual
                          : formData.stockActual
                      }
                      onChange={(e) => setFormData({ ...formData, stockActual: e.target.value })}
                    />
                    {productoEditando && (
                      <p className="mt-1 text-xs text-slate-500">
                        El stock se modifica desde Ajuste de Inventario.
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Stock Mínimo *
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      className="w-full border border-slate-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={formData.stockMinimo}
                      onChange={(e) => setFormData({ ...formData, stockMinimo: e.target.value })}
                    />
                  </div>
                </div>

                {formError && (
                  <p
                    role="alert"
                    className="rounded-md border border-red-200 bg-red-50 px-3 py-2.5 text-sm font-medium text-red-700"
                  >
                    {formError}
                  </p>
                )}

                <div className="mt-4 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={cerrarModal}
                    className="w-full rounded-md px-4 py-2 text-slate-600 transition-colors hover:bg-slate-100 cursor-pointer sm:w-auto"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="w-full rounded-md bg-blue-600 px-4 py-2 font-medium text-white transition-colors hover:bg-blue-800 cursor-pointer sm:w-auto"
                  >
                    Guardar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="flex-1 min-h-0 overflow-auto">
          <table className="w-full min-w-[760px] border-collapse text-left xl:min-w-0">
            <thead>
              <tr className="bg-slate-100 text-slate-600 text-sm uppercase tracking-wider border-b border-slate-200">
                {renderHeader('Código', 'codProducto')}
                {renderHeader('Nombre', 'descripcion')}
                {renderHeader('Categoría', 'nombreCategoria')}
                {renderHeader('Formato', 'nombreFormato')}
                {renderHeader('Precio', 'precio')}
                {renderHeader('Stock Actual', 'stockActual')}
                {renderHeader('Stock Mínimo', 'stockMinimo')}
                {puedeGestionarProductos && (
                  <th className="sticky top-0 z-10 bg-slate-100 py-2 px-3 font-medium text-center">
                    Acciones
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm text-slate-700">
              {productosFiltrados.length === 0 ? (
                <tr>
                  <td
                    colSpan={puedeGestionarProductos ? 8 : 7}
                    className="text-center py-4 text-slate-500"
                  >
                    {productos.length === 0
                      ? 'No hay productos disponibles.'
                      : 'No se encontraron productos que coincidan con la búsqueda.'}
                  </td>
                </tr>
              ) : (
                productosOrdenados.map((producto) => {
                  const esCritico = producto.stockActual <= producto.stockMinimo;
                  return (
                    <tr
                      key={producto.idProducto}
                      className={`transition-colors ${
                        producto.stockActual === 0
                          ? 'bg-red-50/40 hover:bg-red-50/70'
                          : esCritico
                          ? 'bg-amber-50/40 hover:bg-amber-50/70'
                          : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-2 px-3 font-mono text-xs">{producto.codProducto}</td>
                      <td className="py-2 px-3">
                        <div className="font-medium">{producto.descripcion}</div>
                        {producto.nombrePantone && (
                          <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                            <span
                              className="inline-block w-3 h-3 rounded-full border border-slate-300"
                              style={{ backgroundColor: producto.hexPantone || '#CBD5E1' }}
                            />
                            <span>{producto.nombrePantone}</span>
                          </div>
                        )}
                      </td>
                      <td className="py-2 px-3">
                        <div className="font-medium text-slate-800">{producto.nombreCategoria}</div>
                        {producto.nombreTipoPintura && (
                          <div className="text-xs text-blue-600">{producto.nombreTipoPintura}</div>
                        )}
                      </td>
                      <td className="py-2 px-3">{producto.nombreFormato || '—'}</td>
                      <td className="py-2 px-3">${producto.precio.toLocaleString('es-CL')}</td>
                      <td className="py-2 px-3 text-center">
                        {renderBadgeStock(producto.stockActual, producto.stockMinimo)}
                      </td>
                      <td className="py-2 px-3 text-center">{producto.stockMinimo}</td>
                      {puedeGestionarProductos && (
                        <td className="py-2 px-3">
                          <div className="flex justify-center items-center gap-1 p-1.5">
                            <button
                              onClick={() => abrirVentanaEditar(producto)}
                              type="button"
                              className="group inline-flex items-center justify-center p-1.5 text-blue-600 hover:bg-blue-100 rounded-md hover:text-blue-800 transition-colors cursor-pointer"
                              title="Editar"
                            >
                              <PenIcon className="w-4 h-4 text-blue-600" />
                            </button>
                            <button
                              onClick={() => eliminarProducto(producto)}
                              type="button"
                              className="group inline-flex items-center justify-center p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                              title="Eliminar"
                            >
                              <TrashIcon className="w-4 h-4 text-red-500" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}