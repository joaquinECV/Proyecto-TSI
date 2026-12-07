import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import api from '../config';
import MagnifierIcon from '../components/ui/magnifier-icon';
import { AnimatedBadge } from '../components/motion/animated-badge';
import { MermaResponse, Producto, TipoMovimiento } from '../types/ventas';
import { UsuarioSesion } from '../types/auth';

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

export function Merma() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [tiposMovimiento, setTiposMovimiento] = useState<TipoMovimiento[]>([]);
  const [codProducto, setCodProducto] = useState<string>('');
  const [busquedaProducto, setBusquedaProducto] = useState<string>('');
  const [resultadosAbiertos, setResultadosAbiertos] = useState<boolean>(false);
  const [indiceProductoActivo, setIndiceProductoActivo] = useState<number>(-1);
  const [idTipoMovimiento, setIdTipoMovimiento] = useState<string>('');
  const [cantidad, setCantidad] = useState<string>('1');

  const [loading, setLoading] = useState<boolean>(true);
  const [procesando, setProcesando] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [resultado, setResultado] = useState<MermaResponse | null>(null);

  const usuarioRaw = localStorage.getItem('usuario');
  let usuario: Partial<UsuarioSesion> = {};
  try {
    usuario = usuarioRaw ? JSON.parse(usuarioRaw) : {};
  } catch {
    usuario = {};
  }

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const [resProd, resTipos] = await Promise.all([
        api.get<Producto[]>('/productos'),
        api.get<TipoMovimiento[]>('/catalogos/tipos-movimiento'),
      ]);
      setProductos(resProd.data);
      const tiposDisponibles = resTipos.data.filter(
        (t) => t.nombre.toUpperCase() !== 'SALIDA'
      );
      setTiposMovimiento(tiposDisponibles);
      if (tiposDisponibles.length > 0) {
        const defaultMerma =
          tiposDisponibles.find((t) => t.nombre.toUpperCase() === 'MERMA') ??
          tiposDisponibles[0];
        setIdTipoMovimiento(String(defaultMerma.idTipoMovimiento));
      }
    } catch (err) {
      setError(extraerMensajeError(err, 'No se pudieron cargar los datos de inventario.'));
    } finally {
      setLoading(false);
    }
  };

  const productoSeleccionado = useMemo(
    () => productos.find((p) => p.codProducto === codProducto) ?? null,
    [productos, codProducto]
  );

  const productosFiltrados = useMemo(() => {
    const textoBusqueda = busquedaProducto.trim().toLowerCase();
    if (!textoBusqueda) return [];
    return productos.filter(
      (producto) =>
        producto.codProducto.toLowerCase().includes(textoBusqueda) ||
        producto.descripcion.toLowerCase().includes(textoBusqueda)
    );
  }, [productos, busquedaProducto]);

  const seleccionarProducto = (producto: Producto) => {
    setCodProducto(producto.codProducto);
    setBusquedaProducto(`${producto.codProducto} · ${producto.descripcion}`);
    setResultadosAbiertos(false);
    setIndiceProductoActivo(-1);
  };

  const navegarResultados = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setResultadosAbiertos(false);
      setIndiceProductoActivo(-1);
      return;
    }

    if (e.key === 'ArrowDown' && productosFiltrados.length > 0) {
      e.preventDefault();
      setResultadosAbiertos(true);
      setIndiceProductoActivo((indice) =>
        Math.min(indice + 1, productosFiltrados.length - 1)
      );
    } else if (e.key === 'ArrowUp' && productosFiltrados.length > 0) {
      e.preventDefault();
      setResultadosAbiertos(true);
      setIndiceProductoActivo((indice) => Math.max(indice - 1, 0));
    } else if (
      e.key === 'Enter' &&
      resultadosAbiertos &&
      indiceProductoActivo >= 0 &&
      productosFiltrados[indiceProductoActivo]
    ) {
      e.preventDefault();
      seleccionarProducto(productosFiltrados[indiceProductoActivo]);
    }
  };

  const tipoSeleccionado = useMemo(
    () =>
      tiposMovimiento.find((t) => String(t.idTipoMovimiento) === idTipoMovimiento) ?? null,
    [tiposMovimiento, idTipoMovimiento]
  );

  const esEntrada = useMemo(() => {
    const nombre = (tipoSeleccionado?.nombre ?? '').toUpperCase();
    return (
      nombre.includes('ENTRADA') ||
      nombre.includes('INGRESO') ||
      nombre.includes('REPOSICION') ||
      nombre.includes('DEVOLUCION')
    );
  }, [tipoSeleccionado]);

  const registrarAjuste = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResultado(null);

    if (!codProducto) {
      setError('Debes seleccionar un producto.');
      return;
    }

    const cant = Number(cantidad);
    if (!Number.isInteger(cant) || cant <= 0) {
      setError('La cantidad debe ser un número entero mayor a 0.');
      return;
    }

    setProcesando(true);
    try {
      const res = await api.post<MermaResponse>('/bodega/ajuste-stock', {
        codProducto,
        cantidad: cant,
        ...(usuario.idUsuario ? { idUsuario: usuario.idUsuario } : {}),
        ...(idTipoMovimiento ? { idTipoMovimiento: Number(idTipoMovimiento) } : {}),
      });
      setResultado(res.data);
      setCantidad('1');
      const resProd = await api.get<Producto[]>('/productos');
      setProductos(resProd.data);
    } catch (err) {
      setError(extraerMensajeError(err, 'No se pudo registrar el ajuste de inventario.'));
    } finally {
      setProcesando(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-slate-600">Cargando ajuste de inventario...</div>;
  }

  return (
    <div className="h-full min-h-0 overflow-auto bg-slate-50">
      <div className="max-w-3xl mx-auto bg-white shadow-sm rounded-xl border border-slate-200 p-6 space-y-6">
        <section className="rounded-[28px] border border-slate-200 bg-slate-50 p-5 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-800">Ajuste de Inventario y Mermas</h1>
        </section>

        {error && (
          <div role="alert" className="bg-red-100 text-red-700 p-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {resultado && (
          <div
            role="status"
            className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl text-sm space-y-1"
          >
            <p className="font-semibold">{resultado.mensaje}</p>
            <p>
              Producto: <span className="font-mono">{resultado.codProducto}</span> ·{' '}
              {resultado.descripcionProducto}
            </p>
            <p>
              Nuevo stock disponible: <strong>{resultado.stockResultante}</strong> unidades
            </p>
          </div>
        )}

        <form onSubmit={registrarAjuste} className="space-y-4">
          <div>
            <label
              htmlFor="buscar-producto-merma"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Producto *
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <MagnifierIcon className="h-5 w-5 text-slate-400" />
              </div>
              <input
                id="buscar-producto-merma"
                type="text"
                role="combobox"
                aria-autocomplete="list"
                aria-expanded={
                  resultadosAbiertos && busquedaProducto.trim().length > 0
                }
                aria-controls="resultados-productos-merma"
                aria-activedescendant={
                  indiceProductoActivo >= 0
                    ? `producto-merma-${productosFiltrados[indiceProductoActivo]?.idProducto}`
                    : undefined
                }
                autoComplete="off"
                required
                placeholder="Buscar por código o nombre..."
                className="w-full rounded-full border border-slate-300 bg-white py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={busquedaProducto}
                onFocus={() => {
                  if (!codProducto) setResultadosAbiertos(true);
                }}
                onBlur={() => {
                  setResultadosAbiertos(false);
                  setIndiceProductoActivo(-1);
                }}
                onChange={(e) => {
                  setBusquedaProducto(e.target.value);
                  setCodProducto('');
                  setIndiceProductoActivo(-1);
                  setResultadosAbiertos(true);
                }}
                onKeyDown={navegarResultados}
              />
              {resultadosAbiertos && busquedaProducto.trim().length > 0 && (
                <div
                  id="resultados-productos-merma"
                  role="listbox"
                  aria-label="Productos coincidentes"
                  className="absolute z-20 mt-2 max-h-60 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white p-1 shadow-lg"
                >
                  {productosFiltrados.length === 0 ? (
                    <p className="px-3 py-2 text-sm text-slate-500">
                      No se encontraron productos.
                    </p>
                  ) : (
                    productosFiltrados.map((producto, indice) => (
                      <button
                        key={producto.idProducto}
                        id={`producto-merma-${producto.idProducto}`}
                        type="button"
                        role="option"
                        aria-selected={indice === indiceProductoActivo}
                        onPointerDown={(e) => e.preventDefault()}
                        onMouseEnter={() => setIndiceProductoActivo(indice)}
                        onClick={() => seleccionarProducto(producto)}
                        className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition-colors ${
                          indice === indiceProductoActivo
                            ? 'bg-blue-50'
                            : 'hover:bg-slate-50'
                        }`}
                      >
                        <span className="min-w-0">
                          <span className="block font-mono text-xs text-slate-500">
                            {producto.codProducto}
                          </span>
                          <span className="block truncate text-sm font-medium text-slate-800">
                            {producto.descripcion}
                          </span>
                        </span>
                        <span className="shrink-0 text-xs text-slate-500">
                          Stock: {producto.stockActual}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          {productoSeleccionado && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm">
              <div>
                <div className="font-semibold text-slate-800">
                  {productoSeleccionado.descripcion}
                </div>
                <div className="text-xs text-slate-500">
                  Categoría: {productoSeleccionado.nombreCategoria}
                  {productoSeleccionado.nombreFormato
                    ? ` · ${productoSeleccionado.nombreFormato}`
                    : ''}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <AnimatedBadge
                  status={
                    productoSeleccionado.stockActual === 0
                      ? 'danger'
                      : productoSeleccionado.stockActual <= productoSeleccionado.stockMinimo
                      ? 'warning'
                      : 'success'
                  }
                  size="sm"
                >
                  Stock: {productoSeleccionado.stockActual}
                </AnimatedBadge>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Tipo de Movimiento *
              </label>
              <select
                required
                className="w-full border border-slate-300 rounded-lg p-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={idTipoMovimiento}
                onChange={(e) => setIdTipoMovimiento(e.target.value)}
              >
                {tiposMovimiento.map((tm) => (
                  <option key={tm.idTipoMovimiento} value={tm.idTipoMovimiento}>
                    {tm.nombre} {tm.descripcion ? `— ${tm.descripcion}` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Cantidad ({esEntrada ? 'Suma al stock' : 'Descuenta del stock'}) *
              </label>
              <input
                type="number"
                required
                min="1"
                className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={cantidad}
                onChange={(e) => setCantidad(e.target.value)}
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={procesando}
              className="px-6 py-2.5 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors cursor-pointer"
            >
              {procesando ? 'Registrando...' : 'Registrar Ajuste'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Merma;