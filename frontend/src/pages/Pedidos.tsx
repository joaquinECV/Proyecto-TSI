import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import api from '../config';
import MagnifierIcon from '../components/ui/magnifier-icon';
import { AnimatedBadge } from '../components/motion/animated-badge';
import { PedidoEspecialResponse } from '../types/ventas';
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

export default function Pedidos() {
  const [pedidos, setPedidos] = useState<PedidoEspecialResponse[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState<string>('');
  const [filtroEstado, setFiltroEstado] = useState<string>('');
  const [actualizandoId, setActualizandoId] = useState<number | null>(null);

  const usuarioRaw = localStorage.getItem('usuario');
  let usuario: Partial<UsuarioSesion> = {};
  try {
    usuario = usuarioRaw ? JSON.parse(usuarioRaw) : {};
  } catch {
    usuario = {};
  }
  const puedeGestionarEstados =
    usuario.rol === 'ROLE_GERENTE' ||
    usuario.rol === 'ROLE_JEFE_BODEGA' ||
    usuario.rol === 'ROLE_OPERARIO_BODEGA';

  useEffect(() => {
    cargarPedidos();
  }, []);

  const cargarPedidos = async () => {
    try {
      const res = await api.get<PedidoEspecialResponse[]>('/pedidos-especiales');
      setPedidos(res.data);
    } catch (err) {
      setError(extraerMensajeError(err, 'No se pudieron cargar los pedidos especiales.'));
    } finally {
      setLoading(false);
    }
  };

  const cambiarEstado = async (idPedido: number, nuevoEstado: string) => {
    setError(null);
    setActualizandoId(idPedido);
    try {
      const res = await api.patch<PedidoEspecialResponse>(
        `/pedidos-especiales/${idPedido}/estado`,
        { estado: nuevoEstado }
      );
      setPedidos((prev) => prev.map((p) => (p.idPedido === idPedido ? res.data : p)));
    } catch (err) {
      setError(extraerMensajeError(err, 'No se pudo actualizar el estado del pedido.'));
    } finally {
      setActualizandoId(null);
    }
  };

  const pedidosFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return pedidos.filter((p) => {
      const coincideEstado = filtroEstado
        ? p.estadoNombre === filtroEstado || p.estadoCodigo === filtroEstado
        : true;
      if (!coincideEstado) return false;
      if (!q) return true;

      return (
        String(p.idPedido).includes(q) ||
        String(p.idVenta).includes(q) ||
        (p.codigoEspecificacion ?? '').toLowerCase().includes(q) ||
        (p.nombreTipoPintura ?? '').toLowerCase().includes(q) ||
        (p.nombreFormato ?? '').toLowerCase().includes(q) ||
        (p.nombrePantone ?? '').toLowerCase().includes(q) ||
        (p.nombreVendedor ?? '').toLowerCase().includes(q)
      );
    });
  }, [pedidos, busqueda, filtroEstado]);

  const renderBadgeEstado = (pedido: PedidoEspecialResponse) => {
    switch (pedido.estadoNombre) {
      case 'PENDIENTE':
        return (
          <AnimatedBadge status="warning" size="sm">
            {pedido.estadoEtiqueta || 'Pendiente'}
          </AnimatedBadge>
        );
      case 'EN_PREPARACION':
        return (
          <AnimatedBadge status="info" size="sm">
            {pedido.estadoEtiqueta || 'En preparación'}
          </AnimatedBadge>
        );
      case 'LISTO':
        return (
          <AnimatedBadge status="success" size="sm">
            {pedido.estadoEtiqueta || 'Listo'}
          </AnimatedBadge>
        );
      case 'DESPACHADO':
        return (
          <AnimatedBadge status="neutral" size="sm">
            {pedido.estadoEtiqueta || 'Despachado'}
          </AnimatedBadge>
        );
      case 'CANCELADO':
        return (
          <AnimatedBadge status="danger" size="sm">
            {pedido.estadoEtiqueta || 'Cancelado'}
          </AnimatedBadge>
        );
      default:
        return (
          <AnimatedBadge status="neutral" size="sm">
            {pedido.estadoEtiqueta || pedido.estadoNombre}
          </AnimatedBadge>
        );
    }
  };

  if (loading) {
    return <div className="p-8 text-slate-600">Cargando pedidos especiales...</div>;
  }

  return (
    <div className="h-full min-h-0 bg-slate-50">
      <div className="h-full min-h-0 max-w-6xl mx-auto bg-white shadow-sm rounded-xl border border-slate-200 p-6 flex flex-col">
        <section className="mb-5 rounded-[28px] border border-slate-200 bg-slate-50 p-5 shadow-sm">
          <h1 className="mb-4 text-2xl font-bold text-slate-800">Pedidos Especiales</h1>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative min-w-0 flex-1">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <MagnifierIcon className="w-5 h-5 text-slate-400" />
              </div>
              <input
                type="text"
                placeholder="Buscar por #pedido, #venta, color Pantone, formato o vendedor..."
                className="w-full rounded-full border border-slate-300 bg-white py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </div>

            <select
              className="w-full sm:w-56 rounded-full border border-slate-300 bg-white py-2 px-4 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
            >
              <option value="">Todos los estados</option>
              <option value="PENDIENTE">Pendiente</option>
              <option value="EN_PREPARACION">En preparación</option>
              <option value="LISTO">Listo para retiro</option>
              <option value="DESPACHADO">Despachado</option>
              <option value="CANCELADO">Cancelado</option>
            </select>
          </div>
        </section>

        {error && (
          <div role="alert" className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm">
            {error}
          </div>
        )}

        <div className="flex-1 min-h-0 overflow-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-600 text-sm uppercase tracking-wider border-b border-slate-200">
                <th className="sticky top-0 z-10 bg-slate-100 py-2.5 px-3 font-medium">Pedido</th>
                <th className="sticky top-0 z-10 bg-slate-100 py-2.5 px-3 font-medium">Producto</th>
                <th className="sticky top-0 z-10 bg-slate-100 py-2.5 px-3 font-medium">Color</th>
                <th className="sticky top-0 z-10 bg-slate-100 py-2.5 px-3 font-medium text-center">
                  Cant.
                </th>
                <th className="sticky top-0 z-10 bg-slate-100 py-2.5 px-3 font-medium">Estado</th>
                {puedeGestionarEstados && (
                  <th className="sticky top-0 z-10 bg-slate-100 py-2.5 px-3 font-medium text-center">
                    Acciones
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm text-slate-700">
              {pedidosFiltrados.length === 0 ? (
                <tr>
                  <td
                    colSpan={puedeGestionarEstados ? 6 : 5}
                    className="text-center py-6 text-slate-500"
                  >
                    No hay pedidos especiales que coincidan con los filtros.
                  </td>
                </tr>
              ) : (
                pedidosFiltrados.map((pedido) => {
                  const ocupado = actualizandoId === pedido.idPedido;

                  return (
                    <tr key={pedido.idPedido} className="hover:bg-slate-50 transition-colors">
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-slate-800">#{pedido.idPedido}</div>
                        <div className="text-xs text-slate-500">Venta #{pedido.idVenta}</div>
                      </td>

                      <td className="py-2.5 px-3">
                        <div className="font-medium text-slate-800">
                          {pedido.nombreTipoPintura}
                        </div>
                        <div className="text-xs text-slate-500">
                          Formato: {pedido.nombreFormato}
                          {pedido.codigoEspecificacion ? ` · ${pedido.codigoEspecificacion}` : ''}
                        </div>
                      </td>

                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="w-5 h-5 rounded-full border border-slate-300 shrink-0 shadow-xs"
                            style={{ backgroundColor: pedido.hexPantone || '#CBD5E1' }}
                          />
                          <div>
                            <div className="font-medium text-slate-800">
                              {pedido.nombrePantone}
                            </div>
                            <div className="font-mono text-xs text-slate-400">
                              {pedido.hexPantone}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-2.5 px-3 text-center font-semibold">
                        {pedido.cantidad}
                      </td>

                      <td className="py-2.5 px-3">{renderBadgeEstado(pedido)}</td>

                      {puedeGestionarEstados && (
                        <td className="py-2.5 px-3">
                          <div className="flex flex-wrap justify-center gap-1.5">
                            {pedido.estadoNombre === 'PENDIENTE' && (
                              <>
                                <button
                                  type="button"
                                  disabled={ocupado}
                                  onClick={() =>
                                    cambiarEstado(pedido.idPedido, 'EN_PREPARACION')
                                  }
                                  className="px-2.5 py-1 text-xs font-medium rounded-md bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
                                >
                                  Preparar
                                </button>
                                <button
                                  type="button"
                                  disabled={ocupado}
                                  onClick={() => cambiarEstado(pedido.idPedido, 'CANCELADO')}
                                  className="px-2.5 py-1 text-xs font-medium rounded-md bg-red-50 text-red-600 hover:bg-red-100 disabled:opacity-50 cursor-pointer"
                                >
                                  Cancelar
                                </button>
                              </>
                            )}

                            {pedido.estadoNombre === 'EN_PREPARACION' && (
                              <>
                                <button
                                  type="button"
                                  disabled={ocupado}
                                  onClick={() => cambiarEstado(pedido.idPedido, 'LISTO')}
                                  className="px-2.5 py-1 text-xs font-medium rounded-md bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                                >
                                  Marcar Listo
                                </button>
                                <button
                                  type="button"
                                  disabled={ocupado}
                                  onClick={() => cambiarEstado(pedido.idPedido, 'CANCELADO')}
                                  className="px-2.5 py-1 text-xs font-medium rounded-md bg-red-50 text-red-600 hover:bg-red-100 disabled:opacity-50 cursor-pointer"
                                >
                                  Cancelar
                                </button>
                              </>
                            )}

                            {(pedido.estadoNombre === 'LISTO' ||
                              pedido.estadoNombre === 'DESPACHADO' ||
                              pedido.estadoNombre === 'CANCELADO') && (
                              <span className="text-xs text-slate-400">
                                {pedido.estadoNombre === 'LISTO'
                                  ? 'Retiro en despacho'
                                  : 'Sin acciones'}
                              </span>
                            )}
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