import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import api from '../config';
import MagnifierIcon from '../components/ui/magnifier-icon';
import TrashIcon from '../components/ui/trash-icon';
import { ShoppingCart, Printer } from 'lucide-react';
import { motion } from 'motion/react';
import { UsuarioSesion } from '../types/auth';
import { AnimatedBadge } from '../components/motion/animated-badge';
import {
  Categoria,
  ColorPantone,
  Formato,
  ItemCarritoFisico,
  ItemPedidoEspecial,
  Producto,
  QrResponse,
  TipoPintura,
  VentaResponse,
} from '../types/ventas';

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

export default function Venta() {
  const [tabActiva, setTabActiva] = useState<'fisicos' | 'especiales'>('fisicos');
  const [carritoAbierto, setCarritoAbierto] = useState<boolean>(false);

  const navegarPestanas = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    let destino: 'fisicos' | 'especiales';
    if (event.key === 'Home') destino = 'fisicos';
    else if (event.key === 'End') destino = 'especiales';
    else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      destino = tabActiva === 'fisicos' ? 'especiales' : 'fisicos';
    } else return;

    event.preventDefault();
    setTabActiva(destino);
    document.getElementById(destino === 'fisicos' ? 'tab-inventario' : 'tab-especiales')?.focus();
  };

  const [productos, setProductos] = useState<Producto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [tiposPintura, setTiposPintura] = useState<TipoPintura[]>([]);
  const [formatos, setFormatos] = useState<Formato[]>([]);
  const [pantones, setPantones] = useState<ColorPantone[]>([]);

  const [loading, setLoading] = useState<boolean>(true);
  const [procesandoVenta, setProcesandoVenta] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [errorEspecial, setErrorEspecial] = useState<string | null>(null);

  const [busqueda, setBusqueda] = useState<string>('');
  const [categoriaFiltro, setCategoriaFiltro] = useState<string>('');

  const [itemsFisicos, setItemsFisicos] = useState<ItemCarritoFisico[]>([]);
  const [itemsEspeciales, setItemsEspeciales] = useState<ItemPedidoEspecial[]>([]);

  const [busquedaPantone, setBusquedaPantone] = useState<string>('');
  const [formEspecial, setFormEspecial] = useState({
    idTipoPintura: '',
    idFormato: '',
    idPantone: '',
    cantidad: '1',
    precioUnitario: '',
  });

  const [ventaConfirmada, setVentaConfirmada] = useState<VentaResponse | null>(null);
  const [qrVenta, setQrVenta] = useState<QrResponse | null>(null);

  useEffect(() => {
    cargarCatalogosYProductos();
  }, []);

  useEffect(() => {
    if (!carritoAbierto) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCarritoAbierto(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [carritoAbierto]);

  const cargarCatalogosYProductos = async () => {
    try {
      const [resProd, resCat, resTiposPintura, resFmt, resPan] = await Promise.all([
        api.get<Producto[]>('/productos'),
        api.get<Categoria[]>('/catalogos/categorias-producto'),
        api.get<TipoPintura[]>('/catalogos/tipos-pintura'),
        api.get<Formato[]>('/catalogos/formatos'),
        api.get<ColorPantone[]>('/catalogos/pantones'),
      ]);
      setProductos(resProd.data);
      setCategorias(resCat.data);
      setTiposPintura(resTiposPintura.data);
      setFormatos(resFmt.data);
      setPantones(resPan.data);
    } catch (err) {
      setError(extraerMensajeError(err, 'No se pudieron cargar los productos y catálogos.'));
    } finally {
      setLoading(false);
    }
  };

  const categoriaPintura = useMemo(
    () => categorias.find((c) => c.nombre.toLowerCase().includes('pintura')) ?? null,
    [categorias]
  );

  const productosFiltrados = useMemo(() => {
    const q = busqueda.toLowerCase();
    return productos.filter((p) => {
      const matchTexto =
        p.codProducto.toLowerCase().includes(q) || p.descripcion.toLowerCase().includes(q);
      const matchCat = categoriaFiltro ? String(p.idCategoria) === categoriaFiltro : true;
      return matchTexto && matchCat;
    });
  }, [productos, busqueda, categoriaFiltro]);

  const pantonesFiltrados = useMemo(() => {
    const q = busquedaPantone.trim().toLowerCase();
    if (!q) return pantones;
    return pantones.filter(
      (p) => p.nombre.toLowerCase().includes(q) || p.hex.toLowerCase().includes(q)
    );
  }, [pantones, busquedaPantone]);

  const pantoneSeleccionado = useMemo(
    () => pantones.find((p) => String(p.idPantone) === formEspecial.idPantone) || null,
    [pantones, formEspecial.idPantone]
  );

  const agregarProductoFisico = (producto: Producto) => {
    if (producto.stockActual <= 0) return;
    setError(null);

    setItemsFisicos((prev) => {
      const existente = prev.find((i) => i.producto.idProducto === producto.idProducto);
      if (existente) {
        if (existente.cantidad >= producto.stockActual) {
          setError(
            `Stock máximo alcanzado para ${producto.descripcion} (${producto.stockActual} unid.).`
          );
          return prev;
        }
        return prev.map((i) =>
          i.producto.idProducto === producto.idProducto
            ? { ...i, cantidad: i.cantidad + 1 }
            : i
        );
      }
      return [...prev, { producto, cantidad: 1 }];
    });
    setCarritoAbierto(true);
  };

  const actualizarCantidadFisico = (idProducto: number, nuevaCantidad: number) => {
    if (nuevaCantidad <= 0) {
      setItemsFisicos((prev) => prev.filter((i) => i.producto.idProducto !== idProducto));
      return;
    }
    setItemsFisicos((prev) =>
      prev.map((i) => {
        if (i.producto.idProducto !== idProducto) return i;
        const tope = Math.min(nuevaCantidad, i.producto.stockActual);
        return { ...i, cantidad: tope };
      })
    );
  };

  const agregarPedidoEspecial = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorEspecial(null);

    const tipoPintura = tiposPintura.find(
      (t) => String(t.idTipoPintura) === formEspecial.idTipoPintura
    );
    const formato = formatos.find((f) => String(f.idFormato) === formEspecial.idFormato);
    const cantidad = Number(formEspecial.cantidad);
    const precioUnitario = formEspecial.precioUnitario ? Number(formEspecial.precioUnitario) : 0;

    if (!tipoPintura || !formato) {
      setErrorEspecial('Debes seleccionar el tipo de pintura y el formato.');
      return;
    }

    if (!Number.isInteger(cantidad) || cantidad <= 0) {
      setErrorEspecial('La cantidad debe ser un número entero mayor a 0.');
      return;
    }

    if (!pantoneSeleccionado) {
      setErrorEspecial('Debes seleccionar un color Pantone válido.');
      return;
    }

    const nuevoItem: ItemPedidoEspecial = {
      idTemp: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      idCategoria: categoriaPintura?.idCategoria,
      nombreCategoria: categoriaPintura?.nombre,
      idTipoPintura: tipoPintura.idTipoPintura,
      nombreTipoPintura: tipoPintura.nombre,
      idFormato: formato.idFormato,
      nombreFormato: formato.nombre,
      idPantone: pantoneSeleccionado.idPantone,
      nombrePantone: pantoneSeleccionado.nombre,
      hexPantone: pantoneSeleccionado.hex,
      descripcionColor: `${pantoneSeleccionado.nombre} (${pantoneSeleccionado.hex})`,
      cantidad,
      precioUnitario: precioUnitario > 0 ? precioUnitario : undefined,
    };

    setItemsEspeciales((prev) => [...prev, nuevoItem]);
    setFormEspecial((prev) => ({
      ...prev,
      cantidad: '1',
      precioUnitario: '',
    }));
    setCarritoAbierto(true);
  };

  const eliminarPedidoEspecial = (idTemp: string) => {
    setItemsEspeciales((prev) => prev.filter((item) => item.idTemp !== idTemp));
  };

  const totalFisicos = useMemo(
    () => itemsFisicos.reduce((acc, item) => acc + item.producto.precio * item.cantidad, 0),
    [itemsFisicos]
  );

  const totalEspeciales = useMemo(
    () =>
      itemsEspeciales.reduce(
        (acc, item) => acc + (item.precioUnitario ?? 0) * item.cantidad,
        0
      ),
    [itemsEspeciales]
  );

  const totalGeneral = totalFisicos + totalEspeciales;
  const totalUnidadesCarrito =
    itemsFisicos.reduce((acc, i) => acc + i.cantidad, 0) +
    itemsEspeciales.reduce((acc, i) => acc + i.cantidad, 0);

  const confirmarVenta = async () => {
    if (itemsFisicos.length === 0 && itemsEspeciales.length === 0) return;

    const usuarioRaw = localStorage.getItem('usuario');
    let usuario: Partial<UsuarioSesion> = {};
    try {
      usuario = usuarioRaw ? JSON.parse(usuarioRaw) : {};
    } catch {
      usuario = {};
    }

    if (!usuario.idUsuario) {
      setError('No se encontró el ID del vendedor en la sesión. Vuelve a iniciar sesión.');
      return;
    }

    setError(null);
    setProcesandoVenta(true);

    try {
      const payload = {
        idUsuario: usuario.idUsuario,
        productosFisicos: itemsFisicos.map((item) => ({
          codProducto: item.producto.codProducto,
          cantidadSolicitada: item.cantidad,
        })),
        pedidosEspeciales: itemsEspeciales.map((item) => ({
          idTipoPintura: item.idTipoPintura,
          ...(item.idCategoria ? { idCategoria: item.idCategoria } : {}),
          idFormato: item.idFormato,
          ...(item.idPantone ? { idPantone: item.idPantone } : {}),
          nombrePantone: item.nombrePantone,
          hexPantone: item.hexPantone,
          descripcionColor: item.descripcionColor,
          cantidad: item.cantidad,
          ...(item.precioUnitario && item.precioUnitario > 0
            ? { precioUnitario: item.precioUnitario }
            : {}),
        })),
      };

      const resVenta = await api.post<VentaResponse>('/ventas', payload);
      setVentaConfirmada(resVenta.data);
      setCarritoAbierto(false);

      try {
        const resQr = await api.get<QrResponse>(`/ventas/qr/${resVenta.data.hashQr}`);
        setQrVenta(resQr.data);
      } catch {
        setQrVenta(null);
      }

      setItemsFisicos([]);
      setItemsEspeciales([]);
      await cargarCatalogosYProductos();
    } catch (err) {
      setError(extraerMensajeError(err, 'No se pudo registrar la venta.'));
    } finally {
      setProcesandoVenta(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-slate-600">Cargando punto de venta...</div>;
  }

  return (
    <div className="h-full min-h-0 bg-slate-50">
      <div className="relative h-full min-h-0 max-w-7xl mx-auto">
        <div className="h-full min-h-0 bg-white rounded-xl border border-slate-200 shadow-sm p-3 flex flex-col sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-800">Punto de Venta</h1>
            </div>

            <div className="flex w-full flex-col items-stretch gap-2 sm:w-auto sm:flex-row sm:items-center sm:gap-4">
              <div
                role="tablist"
                aria-label="Tipo de venta"
                className="relative grid w-full grid-cols-2 rounded-xl bg-slate-100 p-1 sm:w-auto sm:flex-none"
              >
                <motion.span
                  animate={{ x: tabActiva === 'especiales' ? '100%' : 0 }}
                  className="absolute inset-y-1 left-1 right-1/2 rounded-lg bg-white shadow-sm"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  aria-hidden="true"
                />
                <button
                  type="button"
                  role="tab"
                  id="tab-inventario"
                  aria-controls="contenido-venta"
                  aria-selected={tabActiva === 'fisicos'}
                  tabIndex={tabActiva === 'fisicos' ? 0 : -1}
                  onClick={() => setTabActiva('fisicos')}
                  onKeyDown={navegarPestanas}
                  className={`relative z-10 whitespace-nowrap rounded-lg px-2 py-2 text-xs font-medium transition-colors cursor-pointer sm:px-3 sm:text-sm ${
                    tabActiva === 'fisicos'
                      ? 'text-blue-700'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <span className="sm:hidden">Inventario</span>
                  <span className="hidden sm:inline">Catálogo de Productos</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  id="tab-especiales"
                  aria-controls="contenido-venta"
                  aria-selected={tabActiva === 'especiales'}
                  tabIndex={tabActiva === 'especiales' ? 0 : -1}
                  onClick={() => setTabActiva('especiales')}
                  onKeyDown={navegarPestanas}
                  className={`relative z-10 whitespace-nowrap rounded-lg px-2 py-2 text-xs font-medium transition-colors cursor-pointer sm:px-3 sm:text-sm ${
                    tabActiva === 'especiales'
                      ? 'text-blue-700'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Pedido Especial
                </button>
              </div>
              <button
                type="button"
                aria-label={`Carrito, ${totalUnidadesCarrito} productos`}
                aria-haspopup="dialog"
                aria-expanded={carritoAbierto}
                aria-controls="panel-carrito"
                onClick={() => setCarritoAbierto((prev) => !prev)}
                className="relative inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:text-blue-700 hover:shadow-md cursor-pointer sm:w-auto sm:px-3.5"
              >
                <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                <span>Carrito</span>
                <span className="min-w-5 rounded-full bg-blue-600 px-1.5 py-0.5 text-xs font-semibold text-white">
                  {totalUnidadesCarrito}
                </span>
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg mb-4 text-sm"
            >
              {error}
            </div>
          )}

          <div
            id="contenido-venta"
            role="tabpanel"
            aria-labelledby={tabActiva === 'fisicos' ? 'tab-inventario' : 'tab-especiales'}
            className="flex-1 min-h-0 flex flex-col"
          >
            {tabActiva === 'fisicos' ? (
              <>
                <div className="flex flex-col sm:flex-row gap-3 mb-4">
                  <div className="relative flex-1">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                      <MagnifierIcon className="w-4 h-4 text-slate-400" />
                    </div>
                    <input
                      type="text"
                      placeholder="Buscar producto por código o nombre..."
                      className="w-full rounded-full border border-slate-300 bg-white py-2 pl-9 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={busqueda}
                      onChange={(e) => setBusqueda(e.target.value)}
                    />
                  </div>
                  <select
                    className="sm:w-56 rounded-full border border-slate-300 bg-white py-2 px-4 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={categoriaFiltro}
                    onChange={(e) => setCategoriaFiltro(e.target.value)}
                  >
                    <option value="">Todas las categorías</option>
                    {categorias.map((cat) => (
                      <option key={cat.idCategoria} value={cat.idCategoria}>
                        {cat.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex-1 min-h-0 overflow-auto grid grid-cols-1 md:grid-cols-2 gap-3 pr-1 content-start">
                  {productosFiltrados.length === 0 ? (
                    <p className="col-span-full text-center py-8 text-slate-500 text-sm">
                      No se encontraron productos con los filtros actuales.
                    </p>
                  ) : (
                    productosFiltrados.map((producto) => {
                      const sinStock = producto.stockActual <= 0;
                      const enCarrito =
                        itemsFisicos.find((i) => i.producto.idProducto === producto.idProducto)
                          ?.cantidad ?? 0;

                      return (
                        <div
                          key={producto.idProducto}
                          className={`border rounded-xl p-3.5 flex flex-col justify-between transition-colors ${
                            sinStock
                              ? 'bg-slate-50 border-slate-200 opacity-70'
                              : 'bg-white border-slate-200 hover:border-blue-300'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span className="font-mono text-xs text-slate-500">
                                {producto.codProducto}
                              </span>
                              {sinStock ? (
                                <AnimatedBadge status="danger" size="sm">
                                  Agotado
                                </AnimatedBadge>
                              ) : (
                                <AnimatedBadge
                                  status={
                                    producto.stockActual <= producto.stockMinimo
                                      ? 'warning'
                                      : 'success'
                                  }
                                  size="sm"
                                >
                                  Stock: {producto.stockActual}
                                </AnimatedBadge>
                              )}
                            </div>
                            <h3 className="font-semibold text-slate-800 text-sm leading-snug">
                              {producto.descripcion}
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {producto.nombreCategoria || 'Sin categoría'}
                              {producto.nombreFormato ? ` · ${producto.nombreFormato}` : ''}
                            </p>
                          </div>

                          <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-100">
                            <span className="font-bold text-slate-800">
                              ${producto.precio.toLocaleString('es-CL')}
                            </span>
                            <button
                              type="button"
                              disabled={sinStock || enCarrito >= producto.stockActual}
                              onClick={() => agregarProductoFisico(producto)}
                              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-600 text-white hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 transition-colors cursor-pointer disabled:cursor-not-allowed"
                            >
                              {enCarrito > 0 ? `+ Agregar (${enCarrito})` : '+ Agregar'}
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </>
            ) : (
              <form
                onSubmit={agregarPedidoEspecial}
                className="flex-1 min-h-0 overflow-auto space-y-4 pr-1"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Tipo de Pintura (Base) *
                    </label>
                    <select
                      required
                      className="w-full border border-slate-300 rounded-lg p-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={formEspecial.idTipoPintura}
                      onChange={(e) =>
                        setFormEspecial({ ...formEspecial, idTipoPintura: e.target.value })
                      }
                    >
                      <option value="" disabled>
                        Seleccione tipo de pintura...
                      </option>
                      {tiposPintura.map((tipo) => (
                        <option key={tipo.idTipoPintura} value={tipo.idTipoPintura}>
                          {tipo.nombre}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Formato / Envase *
                    </label>
                    <select
                      required
                      className="w-full border border-slate-300 rounded-lg p-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={formEspecial.idFormato}
                      onChange={(e) =>
                        setFormEspecial({ ...formEspecial, idFormato: e.target.value })
                      }
                    >
                      <option value="" disabled>
                        Seleccione formato...
                      </option>
                      {formatos.map((fmt) => (
                        <option key={fmt.idFormato} value={fmt.idFormato}>
                          {fmt.nombre} ({fmt.codigo})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/70 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-slate-700">
                      Selección de Color Pantone *
                    </label>
                  </div>

                  <div className="space-y-2.5">
                    <input
                      type="text"
                      placeholder="Filtrar Pantone por nombre o HEX..."
                      className="w-full border border-slate-300 rounded-lg p-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={busquedaPantone}
                      onChange={(e) => setBusquedaPantone(e.target.value)}
                    />
                    <div className="flex items-center gap-3">
                      <select
                        required
                        className="flex-1 border border-slate-300 rounded-lg p-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={formEspecial.idPantone}
                        onChange={(e) =>
                          setFormEspecial({ ...formEspecial, idPantone: e.target.value })
                        }
                      >
                        <option value="" disabled>
                          Seleccione color Pantone...
                        </option>
                        {pantonesFiltrados.map((pan) => (
                          <option key={pan.idPantone} value={pan.idPantone}>
                            {pan.nombre} ({pan.hex})
                          </option>
                        ))}
                      </select>
                      <span
                        className="w-10 h-10 rounded-lg border border-slate-300 shrink-0 shadow-inner"
                        style={{
                          backgroundColor: pantoneSeleccionado?.hex || '#E2E8F0',
                        }}
                        title={pantoneSeleccionado?.nombre || 'Sin color'}
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Cantidad de envases *
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={formEspecial.cantidad}
                      onChange={(e) =>
                        setFormEspecial({ ...formEspecial, cantidad: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Precio Unitario ($)
                    </label>
                    <input
                      type="number"
                      min="1"
                      placeholder="Opcional"
                      className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={formEspecial.precioUnitario}
                      onChange={(e) =>
                        setFormEspecial({ ...formEspecial, precioUnitario: e.target.value })
                      }
                    />
                  </div>
                </div>

                {errorEspecial && (
                  <p
                    role="alert"
                    className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-2.5"
                  >
                    {errorEspecial}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors cursor-pointer"
                >
                  + Añadir Pedido Especial al Carrito
                </button>
              </form>
            )}
          </div>
        </div>

        {carritoAbierto && (
          <div
            id="panel-carrito"
            role="dialog"
            aria-label="Carrito de compra"
            className="absolute right-0 top-36 z-30 flex max-h-[55dvh] w-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white p-4 shadow-xl sm:top-16 sm:max-h-[80vh] sm:w-96 sm:p-5"
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-800">
                Carrito ({totalUnidadesCarrito})
              </h2>
              <button
                type="button"
                onClick={() => setCarritoAbierto(false)}
                className="rounded-md px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cerrar
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-auto space-y-3 pr-1">
              {itemsFisicos.length === 0 && itemsEspeciales.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-10">
                  El carrito está vacío.
                </p>
              ) : (
                <>
                  {itemsFisicos.map((item) => (
                    <div
                      key={item.producto.idProducto}
                      className="border border-slate-200 rounded-lg p-3 text-sm"
                    >
                      <div className="flex justify-between gap-2">
                        <span className="font-medium text-slate-800">
                          {item.producto.descripcion}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            actualizarCantidadFisico(item.producto.idProducto, 0)
                          }
                          className="text-red-500 hover:text-red-700 cursor-pointer"
                          title="Quitar"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              actualizarCantidadFisico(
                                item.producto.idProducto,
                                item.cantidad - 1
                              )
                            }
                            className="w-6 h-6 rounded bg-slate-100 hover:bg-slate-200 font-bold cursor-pointer"
                          >
                            -
                          </button>
                          <span className="w-6 text-center font-medium">{item.cantidad}</span>
                          <button
                            type="button"
                            onClick={() =>
                              actualizarCantidadFisico(
                                item.producto.idProducto,
                                item.cantidad + 1
                              )
                            }
                            className="w-6 h-6 rounded bg-slate-100 hover:bg-slate-200 font-bold cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                        <span className="font-semibold text-slate-800">
                          ${(item.producto.precio * item.cantidad).toLocaleString('es-CL')}
                        </span>
                      </div>
                    </div>
                  ))}

                  {itemsEspeciales.map((item) => (
                    <div
                      key={item.idTemp}
                      className="border border-indigo-200 bg-indigo-50/40 rounded-lg p-3 text-sm"
                    >
                      <div className="flex justify-between gap-2">
                        <div>
                          <span className="text-[11px] font-semibold uppercase text-indigo-600">
                            Pedido Especial
                          </span>
                          <p className="font-medium text-slate-800">
                            {item.nombreTipoPintura} · {item.nombreFormato}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => eliminarPedidoEspecial(item.idTemp)}
                          className="text-red-500 hover:text-red-700 cursor-pointer"
                          title="Quitar"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span
                          className="w-4 h-4 rounded-full border border-slate-300 shrink-0"
                          style={{ backgroundColor: item.hexPantone }}
                        />
                        <span className="text-xs text-slate-600 truncate">
                          {item.nombrePantone}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mt-2 text-xs text-slate-600">
                        <span>Cantidad: {item.cantidad}</span>
                        <span className="font-semibold text-slate-800">
                          {item.precioUnitario
                            ? `$${(item.precioUnitario * item.cantidad).toLocaleString('es-CL')}`
                            : 'A cotizar'}
                        </span>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>

            <div className="border-t border-slate-200 pt-3 mt-3 space-y-3">
              <div className="flex items-center justify-between text-base font-bold text-slate-800">
                <span>Total</span>
                <span>${totalGeneral.toLocaleString('es-CL')}</span>
              </div>
              <button
                type="button"
                disabled={
                  procesandoVenta ||
                  (itemsFisicos.length === 0 && itemsEspeciales.length === 0)
                }
                onClick={confirmarVenta}
                className="w-full py-2.5 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                {procesandoVenta ? 'Registrando venta...' : 'Confirmar Venta'}
              </button>
            </div>
          </div>
        )}
      </div>

      {ventaConfirmada && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4">
          <div className="max-h-[90dvh] w-full max-w-2xl space-y-5 overflow-y-auto rounded-xl bg-white p-4 shadow-xl sm:max-h-[90vh] sm:p-6">
            <div id="orden-imprimible" className="space-y-4 text-left text-slate-800">
              <div className="flex flex-col items-start gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:justify-between">
                <div>
                  <img
                    src="/gammacolor.png"
                    alt="Pinturas Gamma Color"
                    className="h-10 w-auto object-contain mb-2"
                  />
                  <h2 className="text-xl font-bold text-slate-900">
                    Orden de Compra #{ventaConfirmada.idVenta}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Comprobante de venta y retiro en bodega
                  </p>
                </div>

                <div className="space-y-1 text-left text-xs text-slate-600 sm:text-right">
                  <p>
                    <span className="font-semibold">Fecha:</span>{' '}
                    {new Date(ventaConfirmada.fechaHora).toLocaleString('es-CL', {
                      dateStyle: 'short',
                      timeStyle: 'short',
                    })}
                  </p>
                  <p>
                    <span className="font-semibold">Vendedor:</span>{' '}
                    {ventaConfirmada.nombreVendedor}
                  </p>
                </div>
              </div>

              {ventaConfirmada.detalles && ventaConfirmada.detalles.length > 0 && (
                <div className="min-w-0 overflow-x-auto">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Productos de Inventario
                  </h3>
                  <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-300 text-xs uppercase text-slate-600">
                        <th className="py-1.5 pr-2">Código</th>
                        <th className="py-1.5 px-2">Descripción</th>
                        <th className="py-1.5 px-2 text-center">Cant.</th>
                        <th className="py-1.5 px-2 text-right">P. Unit.</th>
                        <th className="py-1.5 pl-2 text-right">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {ventaConfirmada.detalles.map((det, idx) => (
                        <tr key={det.idDetalle ?? idx}>
                          <td className="py-1.5 pr-2 font-mono text-xs">{det.codProducto}</td>
                          <td className="py-1.5 px-2">{det.descripcion || '—'}</td>
                          <td className="py-1.5 px-2 text-center">{det.cantidadSolicitada}</td>
                          <td className="py-1.5 px-2 text-right">
                            ${det.precioUnitario.toLocaleString('es-CL')}
                          </td>
                          <td className="py-1.5 pl-2 text-right font-medium">
                            $
                            {(
                              det.subtotal ?? det.precioUnitario * det.cantidadSolicitada
                            ).toLocaleString('es-CL')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {ventaConfirmada.pedidosEspeciales &&
                ventaConfirmada.pedidosEspeciales.length > 0 && (
                  <div className="min-w-0 overflow-x-auto">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                      Pedidos Especiales 
                    </h3>
                    <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-300 text-xs uppercase text-slate-600">
                          <th className="py-1.5 pr-2">Tipo Pintura</th>
                          <th className="py-1.5 px-2">Formato</th>
                          <th className="py-1.5 px-2">Color</th>
                          <th className="py-1.5 px-2 text-center">Cant.</th>
                          <th className="py-1.5 pl-2 text-right">Subtotal</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {ventaConfirmada.pedidosEspeciales.map((pe) => (
                          <tr key={pe.idPedido}>
                            <td className="py-1.5 pr-2 font-medium">{pe.nombreTipoPintura}</td>
                            <td className="py-1.5 px-2">{pe.nombreFormato}</td>
                            <td className="py-1.5 px-2">
                              <span className="inline-flex items-center gap-1.5">
                                <span
                                  className="inline-block w-3.5 h-3.5 rounded-full border border-slate-400"
                                  style={{ backgroundColor: pe.hexPantone || '#CBD5E1' }}
                                />
                                <span>
                                  {pe.nombrePantone} ({pe.hexPantone})
                                </span>
                              </span>
                            </td>
                            <td className="py-1.5 px-2 text-center">{pe.cantidad}</td>
                            <td className="py-1.5 pl-2 text-right font-medium">
                              {pe.precioUnitario
                                ? `$${(pe.precioUnitario * pe.cantidad).toLocaleString('es-CL')}`
                                : 'A cotizar'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200 pt-4">
                <div className="flex items-center gap-3">
                  {qrVenta?.qrBase64 && (
                    <img
                      src={
                        qrVenta.qrBase64.startsWith('data:')
                          ? qrVenta.qrBase64
                          : `data:image/png;base64,${qrVenta.qrBase64}`
                      }
                      alt={`QR Venta ${ventaConfirmada.idVenta}`}
                      className="w-28 h-28 border border-slate-300 rounded-lg p-1.5 shrink-0"
                    />
                  )}
                  <div className="text-xs text-slate-600 space-y-1">
                    <p className="font-semibold text-slate-800">
                      Presentar este código QR en bodega para despacho
                    </p>
                    <p className="font-mono text-[11px] text-slate-500 break-all max-w-xs">
                      {ventaConfirmada.hashQr}
                    </p>
                  </div>
                </div>

                <div className="text-right self-end sm:self-center">
                  <div className="text-xs uppercase text-slate-500">Total Orden</div>
                  <div className="text-2xl font-bold text-slate-900">
                    ${ventaConfirmada.totalVenta.toLocaleString('es-CL')}
                  </div>
                </div>
              </div>
            </div>

            <div className="no-print flex flex-col sm:flex-row gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 bg-slate-800 text-white rounded-lg font-medium hover:bg-slate-900 transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                Imprimir Orden
              </button>
              <button
                type="button"
                onClick={() => {
                  setVentaConfirmada(null);
                  setQrVenta(null);
                }}
                className="flex-1 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors cursor-pointer"
              >
                Nueva Venta
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}