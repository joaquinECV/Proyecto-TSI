import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import axios from 'axios';
import api from '../config';
import { AnimatedBadge } from '../components/motion/animated-badge';
import { DashboardResumen } from '../types/ventas';
import { UsuarioSesion } from '../types/auth';
import {
  AlertTriangle,
  ArrowUpDown,
  ClipboardList,
  DollarSign,
  PackageCheck,
  Palette,
} from 'lucide-react';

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

export default function Menu() {
  const [resumen, setResumen] = useState<DashboardResumen | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const usuarioRaw = localStorage.getItem('usuario');
  let usuario: Partial<UsuarioSesion> = {};
  try {
    usuario = usuarioRaw ? JSON.parse(usuarioRaw) : {};
  } catch {
    usuario = {};
  }

  useEffect(() => {
    cargarResumen();
  }, []);

  const cargarResumen = async () => {
    try {
      const res = await api.get<DashboardResumen>('/dashboard/resumen');
      setResumen(res.data);
    } catch (err) {
      setError(extraerMensajeError(err, 'No se pudo cargar el resumen operacional.'));
    } finally {
      setLoading(false);
    }
  };

  const formatearFecha = (iso: string) => {
    const fecha = new Date(iso);
    if (Number.isNaN(fecha.getTime())) return iso;
    return fecha.toLocaleString('es-CL', {
      dateStyle: 'short',
      timeStyle: 'short',
    });
  };

  if (loading) {
    return <div className="p-8 text-slate-600">Cargando panel principal...</div>;
  }

  return (
    <div className="h-full min-h-0 overflow-auto bg-slate-50">
      <div className="max-w-6xl mx-auto space-y-6 pb-4">
        <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Bienvenido, {usuario.nombreCompleto || 'Usuario'}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Resumen operativo diario · Pinturas Gamma Color
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(usuario.rol === 'ROLE_GERENTE' || usuario.rol === 'ROLE_VENDEDOR') && (
              <Link
                to="/ventas"
                className="rounded-full bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
              >
                + Nueva Venta
              </Link>
            )}
            {(usuario.rol === 'ROLE_GERENTE' ||
              usuario.rol === 'ROLE_JEFE_BODEGA' ||
              usuario.rol === 'ROLE_OPERARIO_BODEGA') && (
              <Link
                to="/bodega/despacho"
                className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Ir a Despacho
              </Link>
            )}
          </div>
        </section>

        {error && (
          <div role="alert" className="bg-red-100 text-red-700 p-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {resumen && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
                  <span>Ventas de Hoy</span>
                  <DollarSign className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="mt-2 text-2xl font-bold text-slate-800">
                  ${Number(resumen.ingresosHoy ?? 0).toLocaleString('es-CL')}
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {resumen.ventasHoy} {resumen.ventasHoy === 1 ? 'orden registrada' : 'órdenes registradas'}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
                  <span>Pendientes Despacho</span>
                  <PackageCheck className="w-4 h-4 text-blue-600" />
                </div>
                <div className="mt-2 text-2xl font-bold text-slate-800">
                  {resumen.ordenesPendientesDespacho}
                </div>
                <p className="mt-1 text-xs text-slate-500">Órdenes por retirar en bodega</p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
                  <span>Pedidos Especiales</span>
                  <Palette className="w-4 h-4 text-indigo-600" />
                </div>
                <div className="mt-2 text-2xl font-bold text-slate-800">
                  {resumen.pedidosEspecialesPendientes}
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  En cola · {resumen.pedidosEspecialesListos} listos para retiro
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
                  <span>Stock Crítico</span>
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                </div>
                <div className="mt-2 text-2xl font-bold text-slate-800">
                  {resumen.cantidadStockCritico}
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  De {resumen.totalProductosCatalogo} productos en catálogo
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <ClipboardList className="w-4 h-4 text-amber-600" />
                    <h2 className="font-bold text-slate-800">Alertas de Stock Crítico</h2>
                  </div>
                  <Link
                    to="/productos"
                    className="text-xs font-medium text-blue-600 hover:underline"
                  >
                    Ver catálogo
                  </Link>
                </div>

                {resumen.productosStockCritico.length === 0 ? (
                  <p className="text-sm text-slate-500 py-6 text-center">
                    No hay productos bajo el stock mínimo.
                  </p>
                ) : (
                  <div className="overflow-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="bg-slate-100 text-slate-600 text-xs uppercase border-b border-slate-200">
                          <th className="py-2 px-3">Código</th>
                          <th className="py-2 px-3">Producto</th>
                          <th className="py-2 px-3 text-center">Stock</th>
                          <th className="py-2 px-3 text-center">Mín.</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {resumen.productosStockCritico.slice(0, 6).map((prod) => (
                          <tr key={prod.idProducto}>
                            <td className="py-2 px-3 font-mono text-xs">{prod.codProducto}</td>
                            <td className="py-2 px-3 font-medium text-slate-800">
                              {prod.descripcion}
                            </td>
                            <td className="py-2 px-3 text-center">
                              <AnimatedBadge
                                status={prod.stockActual === 0 ? 'danger' : 'warning'}
                                size="sm"
                              >
                                {prod.stockActual}
                              </AnimatedBadge>
                            </td>
                            <td className="py-2 px-3 text-center text-slate-500">
                              {prod.stockMinimo}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <ArrowUpDown className="w-4 h-4 text-blue-600" />
                    <h2 className="font-bold text-slate-800">Últimos Movimientos</h2>
                  </div>
                  {(usuario.rol === 'ROLE_GERENTE' ||
                    usuario.rol === 'ROLE_JEFE_BODEGA' ||
                    usuario.rol === 'ROLE_OPERARIO_BODEGA') && (
                    <Link
                      to="/productos/movimientos"
                      className="text-xs font-medium text-blue-600 hover:underline"
                    >
                      Ver historial
                    </Link>
                  )}
                </div>

                {resumen.ultimosMovimientos.length === 0 ? (
                  <p className="text-sm text-slate-500 py-6 text-center">
                    No existen movimientos registrados.
                  </p>
                ) : (
                  <div className="overflow-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="bg-slate-100 text-slate-600 text-xs uppercase border-b border-slate-200">
                          <th className="py-2 px-3">Tipo</th>
                          <th className="py-2 px-3">Producto</th>
                          <th className="py-2 px-3 text-center">Cant.</th>
                          <th className="py-2 px-3">Fecha</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {resumen.ultimosMovimientos.map((mov) => (
                          <tr key={mov.idMovimiento}>
                            <td className="py-2 px-3">
                              <AnimatedBadge
                                status={mov.cantidadAfectada > 0 ? 'success' : 'warning'}
                                size="sm"
                              >
                                {mov.descripcionTipoMovimiento}
                              </AnimatedBadge>
                            </td>
                            <td className="py-2 px-3">
                              <div className="font-medium text-slate-800">
                                {mov.descripcionProducto}
                              </div>
                              <div className="font-mono text-xs text-slate-400">
                                {mov.codProducto}
                              </div>
                            </td>
                            <td
                              className={`py-2 px-3 text-center font-semibold ${
                                mov.cantidadAfectada > 0 ? 'text-emerald-600' : 'text-red-600'
                              }`}
                            >
                              {mov.cantidadAfectada > 0
                                ? `+${mov.cantidadAfectada}`
                                : mov.cantidadAfectada}
                            </td>
                            <td className="py-2 px-3 text-xs text-slate-500">
                              {formatearFecha(mov.fechaMovimiento)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}