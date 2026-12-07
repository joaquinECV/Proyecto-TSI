import { useState, useEffect, useMemo } from 'react';
import api from '../config';
import { useAuth } from '../context/AuthContext';
import { extraerMensajeError } from '../lib/errors';
import MagnifierIcon from '../components/ui/magnifier-icon';
import { AnimatedBadge } from '../components/motion/animated-badge';
import { QrResponse, VentaResponse } from '../types/ventas';

export default function HistorialVentas() {
  const { usuario } = useAuth();
  const [ventas, setVentas] = useState<VentaResponse[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState<string>('');
  const [estadoFiltro, setEstadoFiltro] = useState<string>('');
  const [tipoProductoFiltro, setTipoProductoFiltro] = useState<string>('');

  const [ventaDetalle, setVentaDetalle] = useState<VentaResponse | null>(null);
  const [qrModal, setQrModal] = useState<QrResponse | null>(null);
  const [cancelandoVenta, setCancelandoVenta] = useState<boolean>(false);

  const puedeCancelarVenta =
    usuario?.rol === 'ROLE_GERENTE' || usuario?.rol === 'ROLE_VENDEDOR';

  useEffect(() => {
    cargarVentas();
  }, []);

  const cargarVentas = async () => {
    try {
      const res = await api.get<VentaResponse[]>('/ventas');
      setVentas(res.data);
    } catch (err) {
      setError(extraerMensajeError(err, 'No se pudo cargar el historial de ventas.'));
    } finally {
      setLoading(false);
    }
  };

  const abrirDetalleVenta = async (venta: VentaResponse) => {
    setVentaDetalle(venta);
    setQrModal(null);
    if (venta.hashQr) {
      try {
        const resQr = await api.get<QrResponse>(`/ventas/qr/${venta.hashQr}`);
        setQrModal(resQr.data);
      } catch {
        setQrModal(null);
      }
    }
  };

  const cancelarVenta = async (idVenta: number) => {
    const confirmar = window.confirm(
      `¿Estás seguro de que deseas anular la Venta #${idVenta}? Se restituirá el stock de los ítems entregados.`
    );
    if (!confirmar) return;

    setCancelandoVenta(true);
    setError(null);
    try {
      const res = await api.patch<VentaResponse>(`/ventas/${idVenta}/cancelar`);
      setVentas((prev) => prev.map((v) => (v.idVenta === idVenta ? res.data : v)));
      setVentaDetalle(res.data);
    } catch (err) {
      setError(extraerMensajeError(err, 'No se pudo anular la venta.'));
    } finally {
      setCancelandoVenta(false);
    }
  };

  const ventasFiltradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return ventas.filter((v) => {
      const coincideEstado = estadoFiltro ? v.estadoVenta === estadoFiltro : true;
      if (!coincideEstado) return false;

      if (tipoProductoFiltro === 'FISICOS' && (v.detalles ?? []).length === 0) return false;
      if (tipoProductoFiltro === 'TINTOMETRIA' && (v.pedidosEspeciales ?? []).length === 0) return false;

      if (!q) return true;

      const matchCabecera =
        String(v.idVenta).includes(q) ||
        v.nombreVendedor.toLowerCase().includes(q) ||
        (v.hashQr ?? '').toLowerCase().includes(q);

      const matchDetalle = (v.detalles ?? []).some(
        (d) =>
          d.codProducto.toLowerCase().includes(q) ||
          (d.descripcion ?? '').toLowerCase().includes(q)
      );

      return matchCabecera || matchDetalle;
    });
  }, [ventas, busqueda, estadoFiltro, tipoProductoFiltro]);

  const renderBadgeEstadoVenta = (estado: string) => {
    switch (estado) {
      case 'P':
        return (
          <AnimatedBadge status="warning" size="sm">
            Pendiente
          </AnimatedBadge>
        );
      case 'E':
      case 'D':
        return (
          <AnimatedBadge status="success" size="sm">
            Entregada
          </AnimatedBadge>
        );
      case 'C':
        return (
          <AnimatedBadge status="danger" size="sm">
            Cancelada
          </AnimatedBadge>
        );
      default:
        return (
          <AnimatedBadge status="neutral" size="sm">
            {estado}
          </AnimatedBadge>
        );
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
    return <div className="p-8 text-slate-600">Cargando historial de ventas...</div>;
  }

  return (
    <div className="h-full min-h-0 bg-slate-50">
      <div className="h-full min-h-0 max-w-6xl mx-auto bg-white shadow-sm rounded-xl border border-slate-200 p-6 flex flex-col">
        <section className="mb-5 rounded-[28px] border border-slate-200 bg-slate-50 p-5 shadow-sm">
          <h1 className="mb-4 text-2xl font-bold text-slate-800">Historial de Ventas</h1>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative min-w-0 flex-1">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <MagnifierIcon className="w-5 h-5 text-slate-400" />
              </div>
              <input
                type="text"
                placeholder="Buscar por #venta, vendedor, código QR o producto..."
                className="w-full rounded-full border border-slate-300 bg-white py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </div>

            <select
              className="w-full sm:w-56 rounded-full border border-slate-300 bg-white py-2 px-4 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={estadoFiltro}
              onChange={(e) => setEstadoFiltro(e.target.value)}
            >
              <option value="">Todos los estados</option>
              <option value="P">Pendiente</option>
              <option value="E">Entregada</option>
              <option value="C">Cancelada</option>
            </select>

            <select
              className="w-full sm:w-56 rounded-full border border-slate-300 bg-white py-2 px-4 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={tipoProductoFiltro}
              onChange={(e) => setTipoProductoFiltro(e.target.value)}
            >
              <option value="">Todos los tipos</option>
              <option value="FISICOS">Con productos físicos</option>
              <option value="TINTOMETRIA">Con tintometría</option>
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
                <th className="sticky top-0 z-10 bg-slate-100 py-2.5 px-3 font-medium">ID Venta</th>
                <th className="sticky top-0 z-10 bg-slate-100 py-2.5 px-3 font-medium">Fecha</th>
                <th className="sticky top-0 z-10 bg-slate-100 py-2.5 px-3 font-medium">Vendedor</th>
                <th className="sticky top-0 z-10 bg-slate-100 py-2.5 px-3 font-medium">Total</th>
                <th className="sticky top-0 z-10 bg-slate-100 py-2.5 px-3 font-medium">Estado</th>
                <th className="sticky top-0 z-10 bg-slate-100 py-2.5 px-3 font-medium text-center">
                  Detalle
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm text-slate-700">
              {ventasFiltradas.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-6 text-slate-500">
                    No se encontraron ventas registradas.
                  </td>
                </tr>
              ) : (
                ventasFiltradas.map((venta) => (
                  <tr key={venta.idVenta} className="hover:bg-slate-50 transition-colors">
                    <td className="py-2.5 px-3 font-semibold text-slate-800">
                      #{venta.idVenta}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">
                      {formatearFecha(venta.fechaHora)}
                    </td>
                    <td className="py-2.5 px-3">{venta.nombreVendedor}</td>
                    <td className="py-2.5 px-3 font-semibold">
                      ${venta.totalVenta.toLocaleString('es-CL')}
                    </td>
                    <td className="py-2.5 px-3">
                      {renderBadgeEstadoVenta(venta.estadoVenta)}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <button
                        type="button"
                        onClick={() => abrirDetalleVenta(venta)}
                        className="px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors cursor-pointer"
                      >
                        Ver detalle / QR
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Detalle de Venta */}
      {ventaDetalle && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto space-y-5">
            <div className="flex items-start justify-between border-b border-slate-200 pb-3">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  Detalle Venta #{ventaDetalle.idVenta}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Vendedor: {ventaDetalle.nombreVendedor} · {formatearFecha(ventaDetalle.fechaHora)}
                </p>
              </div>
              {renderBadgeEstadoVenta(ventaDetalle.estadoVenta)}
            </div>

            {ventaDetalle.detalles && ventaDetalle.detalles.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-slate-700 mb-2">
                  Productos en Inventario
                </h3>
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-100 text-slate-600 text-xs uppercase">
                      <th className="py-2 px-3">Código</th>
                      <th className="py-2 px-3">Producto</th>
                      <th className="py-2 px-3 text-center">Solic.</th>
                      <th className="py-2 px-3 text-center">Entreg.</th>
                      <th className="py-2 px-3 text-right">Precio Unit.</th>
                      <th className="py-2 px-3 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {ventaDetalle.detalles.map((d, idx) => (
                      <tr key={d.idDetalle ?? idx}>
                        <td className="py-2 px-3 font-mono text-xs">{d.codProducto}</td>
                        <td className="py-2 px-3">{d.descripcion || '—'}</td>
                        <td className="py-2 px-3 text-center">{d.cantidadSolicitada}</td>
                        <td className="py-2 px-3 text-center">{d.cantidadEntregada ?? 0}</td>
                        <td className="py-2 px-3 text-right">
                          ${d.precioUnitario.toLocaleString('es-CL')}
                        </td>
                        <td className="py-2 px-3 text-right font-medium">
                          $
                          {(
                            d.subtotal ?? d.precioUnitario * d.cantidadSolicitada
                          ).toLocaleString('es-CL')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {ventaDetalle.pedidosEspeciales && ventaDetalle.pedidosEspeciales.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-slate-700 mb-2">
                  Pedidos Especiales de Tintometría
                </h3>
                <div className="space-y-2">
                  {ventaDetalle.pedidosEspeciales.map((pe) => (
                    <div
                      key={pe.idPedido}
                      className="flex items-center justify-between border border-slate-200 rounded-lg p-3 text-sm"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="w-6 h-6 rounded-full border border-slate-300 shrink-0"
                          style={{ backgroundColor: pe.hexPantone || '#CBD5E1' }}
                        />
                        <div>
                          <div className="font-medium text-slate-800">
                            {pe.nombreTipoPintura} · {pe.nombreFormato}
                          </div>
                          <div className="text-xs text-slate-500">
                            {pe.nombrePantone} ({pe.hexPantone}) · Cant: {pe.cantidad}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                        {pe.estadoEtiqueta || pe.estadoNombre}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200 pt-4">
              {qrModal?.qrBase64 ? (
                <div className="flex items-center gap-3">
                  <img
                    src={
                      qrModal.qrBase64.startsWith('data:')
                        ? qrModal.qrBase64
                        : `data:image/png;base64,${qrModal.qrBase64}`
                    }
                    alt="QR Venta"
                    className="w-24 h-24 border border-slate-200 rounded-lg p-1"
                  />
                  <div className="text-xs text-slate-500 font-mono break-all max-w-xs">
                    {ventaDetalle.hashQr}
                  </div>
                </div>
              ) : (
                <div className="text-xs text-slate-400 font-mono">
                  Hash QR: {ventaDetalle.hashQr}
                </div>
              )}

              <div className="text-right">
                <div className="text-xs text-slate-500">Total Venta</div>
                <div className="text-xl font-bold text-slate-800">
                  ${ventaDetalle.totalVenta.toLocaleString('es-CL')}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              {puedeCancelarVenta && ventaDetalle.estadoVenta === 'P' && (
                <button
                  type="button"
                  disabled={cancelandoVenta}
                  onClick={() => cancelarVenta(ventaDetalle.idVenta)}
                  className="px-4 py-2 bg-red-50 text-red-700 border border-red-200 rounded-lg text-sm font-medium hover:bg-red-100 disabled:opacity-50 cursor-pointer"
                >
                  {cancelandoVenta ? 'Anulando...' : 'Anular Venta'}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setVentaDetalle(null);
                  setQrModal(null);
                }}
                className="px-5 py-2 bg-slate-800 text-white rounded-lg text-sm font-medium hover:bg-slate-900 cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}