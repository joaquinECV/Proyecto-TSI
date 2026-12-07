import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import api from '../config';
import MagnifierIcon from '../components/ui/magnifier-icon';
import { AnimatedBadge } from '../components/motion/animated-badge';
import { MovimientoResponse, TipoMovimiento } from '../types/ventas';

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

const normalizarTexto = (texto: string) =>
  texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

type ClaveOrdenamiento =
  | 'idMovimiento'
  | 'fechaMovimiento'
  | 'descripcionTipoMovimiento'
  | 'codProducto'
  | 'descripcionProducto'
  | 'cantidadAfectada'
  | 'nombreTrabajador';

export function Movimientos() {
  const [movimientos, setMovimientos] = useState<MovimientoResponse[]>([]);
  const [tiposMovimiento, setTiposMovimiento] = useState<TipoMovimiento[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [busqueda, setBusqueda] = useState<string>('');
  const [tipoFiltro, setTipoFiltro] = useState<string>('');
  const [desde, setDesde] = useState<string>('');
  const [hasta, setHasta] = useState<string>('');
  const [sortConfig, setSortConfig] = useState<{
    key: ClaveOrdenamiento | null;
    direction: 'asc' | 'desc';
  }>({ key: null, direction: 'asc' });

  useEffect(() => {
    cargarInicial();
  }, []);

  const cargarInicial = async () => {
    try {
      const [resMov, resTipos] = await Promise.all([
        api.get<MovimientoResponse[]>('/movimientos'),
        api.get<TipoMovimiento[]>('/catalogos/tipos-movimiento'),
      ]);
      setMovimientos(resMov.data);
      setTiposMovimiento(resTipos.data);
    } catch (err) {
      setError(extraerMensajeError(err, 'No se pudo cargar el historial de movimientos.'));
    } finally {
      setLoading(false);
    }
  };

  const buscarConFiltros = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api.get<MovimientoResponse[]>('/movimientos', {
        params: {
          ...(tipoFiltro ? { idTipoMovimiento: Number(tipoFiltro) } : {}),
          ...(desde ? { desde } : {}),
          ...(hasta ? { hasta } : {}),
        },
      });
      setMovimientos(res.data);
    } catch (err) {
      setError(extraerMensajeError(err, 'No se pudieron filtrar los movimientos.'));
    } finally {
      setLoading(false);
    }
  };

  const movimientosFiltrados = useMemo(() => {
    const q = normalizarTexto(busqueda.trim());
    if (!q) return movimientos;
    return movimientos.filter((m) =>
      [m.codProducto, m.descripcionProducto, m.nombreTrabajador].some((valor) =>
        normalizarTexto(valor).includes(q)
      )
    );
  }, [movimientos, busqueda]);

  const movimientosOrdenados = useMemo(() => {
    if (!sortConfig.key) return movimientosFiltrados;

    const { key, direction } = sortConfig;
    return [...movimientosFiltrados].sort((a, b) => {
      const valorA = a[key];
      const valorB = b[key];
      let comparacion: number;

      if (typeof valorA === 'number' && typeof valorB === 'number') {
        comparacion = valorA - valorB;
      } else if (key === 'fechaMovimiento') {
        const fechaA = Date.parse(String(valorA));
        const fechaB = Date.parse(String(valorB));
        comparacion =
          Number.isNaN(fechaA) || Number.isNaN(fechaB)
            ? String(valorA).localeCompare(String(valorB), 'es', {
                numeric: true,
                sensitivity: 'base',
              })
            : fechaA - fechaB;
      } else {
        comparacion = String(valorA).localeCompare(String(valorB), 'es', {
          numeric: true,
          sensitivity: 'base',
        });
      }

      return direction === 'asc' ? comparacion : -comparacion;
    });
  }, [movimientosFiltrados, sortConfig]);

  const solicitarOrdenamiento = (key: ClaveOrdenamiento) => {
    setSortConfig((actual) => {
      if (actual.key !== key) return { key, direction: 'asc' };
      if (actual.direction === 'asc') return { key, direction: 'desc' };
      return { key: null, direction: 'asc' };
    });
  };

  const renderHeader = (label: string, key: ClaveOrdenamiento, centrado = false) => {
    const activo = sortConfig.key === key;
    const direction = activo ? sortConfig.direction : null;
    const ariaSort: 'ascending' | 'descending' | 'none' = direction
      ? direction === 'asc'
        ? 'ascending'
        : 'descending'
      : 'none';
    const estadoOrden = direction === 'asc'
      ? 'ascendente'
      : direction === 'desc'
        ? 'descendente'
        : 'sin ordenar';

    return (
      <th
        key={key}
        scope="col"
        aria-sort={ariaSort}
        className="sticky top-0 z-10 bg-slate-100 px-3 py-2.5 font-medium"
      >
        <button
          type="button"
          onClick={() => solicitarOrdenamiento(key)}
          aria-label={`${label}, ${estadoOrden}. Cambiar orden`}
          className={`inline-flex w-full items-center gap-1.5 text-left transition-colors hover:text-blue-700 ${
            centrado ? 'justify-center' : 'justify-start'
          }`}
        >
          <span>{label}</span>
          <span aria-hidden="true" className="text-[10px] text-slate-400">
            {direction === 'asc' ? '▲' : direction === 'desc' ? '▼' : '↕'}
          </span>
        </button>
      </th>
    );
  };

  const formatearFecha = (iso: string) => {
    const fecha = new Date(iso);
    if (Number.isNaN(fecha.getTime())) return iso;
    return fecha.toLocaleString('es-CL', { dateStyle: 'short', timeStyle: 'short' });
  };

  if (loading) {
    return <div className="p-8 text-slate-600">Cargando historial de movimientos...</div>;
  }

  return (
    <div className="h-full min-h-0 bg-slate-50">
      <div className="mx-auto flex h-full min-h-0 max-w-6xl flex-col rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4 md:p-6">
        <section className="mb-4 rounded-2xl border border-slate-200 bg-slate-50 p-3 shadow-sm sm:mb-5 sm:rounded-[28px] sm:p-5">
          <h1 className="mb-4 text-xl font-bold text-slate-800 sm:text-2xl">
            Historial de Movimientos
          </h1>
          <form
            onSubmit={buscarConFiltros}
            className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 xl:grid-cols-12"
          >
            <div className="relative min-w-0 sm:col-span-2 xl:col-span-3">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <MagnifierIcon className="w-5 h-5 text-slate-400" />
              </div>
              <input
                id="buscar-movimientos"
                type="text"
                placeholder="Buscar por código, descripción o responsable..."
                className="w-full rounded-full border border-slate-300 bg-white py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                aria-label="Buscar por código, descripción o responsable"
              />
            </div>

            <div className="min-w-0 sm:col-span-2 xl:col-span-2">
              <label
                htmlFor="tipo-movimiento"
                className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500"
              >
                Tipo de movimiento
              </label>
              <select
                id="tipo-movimiento"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={tipoFiltro}
                onChange={(e) => setTipoFiltro(e.target.value)}
              >
                <option value="">Todos los tipos</option>
                {tiposMovimiento.map((t) => (
                  <option key={t.idTipoMovimiento} value={t.idTipoMovimiento}>
                    {t.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid min-w-0 grid-cols-1 gap-3 sm:col-span-2 sm:grid-cols-2 xl:col-span-5">
              <div className="min-w-0">
                <label
                  htmlFor="movimientos-desde"
                  className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500"
                >
                  Desde
                </label>
                <input
                  id="movimientos-desde"
                  type="date"
                  className="w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={desde}
                  onChange={(e) => setDesde(e.target.value)}
                />
              </div>
              <div className="min-w-0">
                <label
                  htmlFor="movimientos-hasta"
                  className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500"
                >
                  Hasta
                </label>
                <input
                  id="movimientos-hasta"
                  type="date"
                  className="w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={hasta}
                  onChange={(e) => setHasta(e.target.value)}
                />
              </div>
            </div>

            <div className="sm:col-span-2 xl:col-span-2">
              <button
                type="submit"
                className="w-full rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 cursor-pointer"
              >
                Filtrar
              </button>
            </div>
          </form>
        </section>

        {error && (
          <div role="alert" className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm">
            {error}
          </div>
        )}

        <div className="flex-1 min-h-0 overflow-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-100 text-sm uppercase tracking-wider text-slate-600">
                {renderHeader('ID', 'idMovimiento')}
                {renderHeader('Fecha', 'fechaMovimiento')}
                {renderHeader('Tipo', 'descripcionTipoMovimiento')}
                {renderHeader('Código', 'codProducto')}
                {renderHeader('Producto', 'descripcionProducto')}
                {renderHeader('Cantidad', 'cantidadAfectada', true)}
                {renderHeader('Responsable', 'nombreTrabajador')}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm text-slate-700">
              {movimientosOrdenados.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-6 text-slate-500">
                    No se encontraron movimientos para los filtros seleccionados.
                  </td>
                </tr>
              ) : (
                movimientosOrdenados.map((mov) => (
                  <tr key={mov.idMovimiento} className="hover:bg-slate-50 transition-colors">
                    <td className="py-2.5 px-3 text-slate-500">#{mov.idMovimiento}</td>
                    <td className="py-2.5 px-3 text-slate-600">
                      {formatearFecha(mov.fechaMovimiento)}
                    </td>
                    <td className="py-2.5 px-3">
                      <AnimatedBadge
                        status={
                          mov.cantidadAfectada > 0
                            ? 'success'
                            : mov.descripcionTipoMovimiento.toUpperCase() === 'MERMA'
                            ? 'danger'
                            : 'info'
                        }
                        size="sm"
                      >
                        {mov.descripcionTipoMovimiento}
                      </AnimatedBadge>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-xs">{mov.codProducto}</td>
                    <td className="py-2.5 px-3 font-medium text-slate-800">
                      {mov.descripcionProducto}
                    </td>
                    <td
                      className={`py-2.5 px-3 text-center font-bold ${
                        mov.cantidadAfectada > 0 ? 'text-emerald-600' : 'text-red-600'
                      }`}
                    >
                      {mov.cantidadAfectada > 0
                        ? `+${mov.cantidadAfectada}`
                        : mov.cantidadAfectada}
                    </td>
                    <td className="py-2.5 px-3">{mov.nombreTrabajador}</td>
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

export default Movimientos;