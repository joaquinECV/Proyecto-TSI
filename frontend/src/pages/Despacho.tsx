import { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import jsQR from 'jsqr';
import { ArrowLeft, QrCode, X } from 'lucide-react';
import api from '../config';
import MagnifierIcon from '../components/ui/magnifier-icon';
import { AnimatedBadge } from '../components/motion/animated-badge';
import { DespachoResponse, OrdenQrResponse } from '../types/ventas';
import { UsuarioSesion } from '../types/auth';

interface BarcodeDetectorResult {
  rawValue: string;
}

interface BarcodeDetectorInstance {
  detect: (source: ImageBitmapSource) => Promise<BarcodeDetectorResult[]>;
}

declare global {
  interface Window {
    BarcodeDetector?: new (options?: { formats?: string[] }) => BarcodeDetectorInstance;
  }
}

const MOBILE_QUERY = '(max-width: 767px)';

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

export function Despacho() {
  const [pendientes, setPendientes] = useState<OrdenQrResponse[]>([]);
  const [ordenActiva, setOrdenActiva] = useState<OrdenQrResponse | null>(null);
  const [cantidadesEntrega, setCantidadesEntrega] = useState<Record<string, number>>({});
  const [entregarPedidosListos, setEntregarPedidosListos] = useState<boolean>(true);

  const [codigoBusqueda, setCodigoBusqueda] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [procesando, setProcesando] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [mensajeExito, setMensajeExito] = useState<string | null>(null);

  const [esMovil, setEsMovil] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia(MOBILE_QUERY).matches : false
  );
  const [escanerAbierto, setEscanerAbierto] = useState<boolean>(false);
  const [errorCamara, setErrorCamara] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  const usuarioRaw = localStorage.getItem('usuario');
  let usuario: Partial<UsuarioSesion> = {};
  try {
    usuario = usuarioRaw ? JSON.parse(usuarioRaw) : {};
  } catch {
    usuario = {};
  }

  useEffect(() => {
    const media = window.matchMedia(MOBILE_QUERY);
    const onChange = (e: MediaQueryListEvent) => {
      setEsMovil(e.matches);
      if (!e.matches) setEscanerAbierto(false);
    };
    setEsMovil(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    cargarPendientes();
  }, []);

  const inicializarOrden = (orden: OrdenQrResponse) => {
    setOrdenActiva(orden);
    const iniciales: Record<string, number> = {};
    for (const item of orden.productos) {
      const pendiente = Math.max(0, item.cantidadSolicitada - item.cantidadEntregada);
      iniciales[item.codProducto] = pendiente;
    }
    setCantidadesEntrega(iniciales);
    setEntregarPedidosListos(orden.pedidosEspeciales.some((p) => p.estadoNombre === 'LISTO'));
  };

  const cargarPendientes = async () => {
    try {
      const res = await api.get<OrdenQrResponse[]>('/bodega/pendientes');
      setPendientes(res.data);
    } catch (err) {
      setError(extraerMensajeError(err, 'No se pudieron cargar las órdenes pendientes.'));
    } finally {
      setLoading(false);
    }
  };

  const consultarOrden = useCallback(async (codigoRaw: string) => {
    const q = codigoRaw.trim();
    if (!q) return;

    setError(null);
    setMensajeExito(null);
    setProcesando(true);

    try {
      const esIdNumerico = /^\d+$/.test(q);
      const res = esIdNumerico
        ? await api.get<OrdenQrResponse>(`/bodega/orden/venta/${Number(q)}`)
        : await api.get<OrdenQrResponse>(`/bodega/orden/${encodeURIComponent(q)}`);
      inicializarOrden(res.data);
    } catch (err) {
      setOrdenActiva(null);
      setError(extraerMensajeError(err, 'No se encontró ninguna orden con ese código QR o ID.'));
    } finally {
      setProcesando(false);
    }
  }, []);

  const buscarOrden = async (e: React.FormEvent) => {
    e.preventDefault();
    await consultarOrden(codigoBusqueda);
  };

  const detenerCamara = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  useEffect(() => {
    if (!escanerAbierto) {
      detenerCamara();
      return;
    }

    let activo = true;
    setErrorCamara(null);

    const iniciarCamara = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setErrorCamara(
          'Tu navegador no permite acceder a la cámara. Verifica permisos o accede mediante HTTPS.'
        );
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });

        if (!activo) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        const video = videoRef.current;
        if (!video) return;

        video.srcObject = stream;
        await video.play();

        const detector = window.BarcodeDetector
          ? new window.BarcodeDetector({ formats: ['qr_code'] })
          : null;

        let ultimoEscaneo = 0;

        const procesarFotograma = async (timestamp: number) => {
          if (!activo || !videoRef.current) return;

          if (timestamp - ultimoEscaneo >= 160 && video.readyState === video.HAVE_ENOUGH_DATA) {
            ultimoEscaneo = timestamp;
            let codigoDetectado: string | null = null;

            if (detector) {
              try {
                const resultados = await detector.detect(video);
                if (resultados.length > 0 && resultados[0].rawValue) {
                  codigoDetectado = resultados[0].rawValue.trim();
                }
              } catch {
                // Continuar con el siguiente fotograma
              }
            } else {
              const canvas = canvasRef.current;
              if (canvas && video.videoWidth > 0 && video.videoHeight > 0) {
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                const ctx = canvas.getContext('2d', { willReadFrequently: true });
                if (ctx) {
                  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                  const qr = jsQR(imageData.data, imageData.width, imageData.height, {
                    inversionAttempts: 'dontInvert',
                  });
                  if (qr?.data) {
                    codigoDetectado = qr.data.trim();
                  }
                }
              }
            }

            if (codigoDetectado) {
              navigator.vibrate?.(100);
              detenerCamara();
              setEscanerAbierto(false);
              setCodigoBusqueda(codigoDetectado);
              await consultarOrden(codigoDetectado);
              return;
            }
          }

          rafRef.current = requestAnimationFrame(procesarFotograma);
        };

        rafRef.current = requestAnimationFrame(procesarFotograma);
      } catch {
        if (activo) {
          setErrorCamara(
            'No se pudo abrir la cámara. Revisa los permisos del navegador o que el sitio use HTTPS.'
          );
        }
      }
    };

    iniciarCamara();

    return () => {
      activo = false;
      detenerCamara();
    };
  }, [escanerAbierto, detenerCamara, consultarOrden]);

  const confirmarDespacho = async () => {
    if (!ordenActiva) return;
    setError(null);
    setMensajeExito(null);
    setProcesando(true);

    try {
      const productosEntregados = Object.entries(cantidadesEntrega)
        .filter(([, cant]) => cant > 0)
        .map(([codProducto, cantidadEntregada]) => ({
          codProducto,
          cantidadEntregada,
        }));

      const res = await api.post<DespachoResponse>('/bodega/despacho', {
        hashQr: ordenActiva.hashQr,
        ...(usuario.idUsuario ? { idOperario: usuario.idUsuario } : {}),
        productosEntregados,
        entregarPedidosListos,
      });

      setMensajeExito(res.data.mensaje);
      inicializarOrden(res.data.orden);
      await cargarPendientes();
    } catch (err) {
      setError(extraerMensajeError(err, 'No se pudo procesar el despacho.'));
    } finally {
      setProcesando(false);
    }
  };

  const formatearFecha = (iso: string) => {
    const fecha = new Date(iso);
    if (Number.isNaN(fecha.getTime())) return iso;
    return fecha.toLocaleString('es-CL', { dateStyle: 'short', timeStyle: 'short' });
  };

  const actualizarCantidadEntrega = (
    codProducto: string,
    cantidad: number,
    pendiente: number
  ) => {
    setCantidadesEntrega((prev) => ({
      ...prev,
      [codProducto]: Math.max(0, Math.min(pendiente, cantidad)),
    }));
  };

  if (loading) {
    return <div className="p-8 text-slate-600">Cargando módulo de despacho...</div>;
  }

  return (
    <div className="h-full min-h-0 bg-slate-50">
      <div className="h-full min-h-0 max-w-6xl mx-auto bg-white shadow-sm rounded-xl border border-slate-200 p-3 sm:p-6 flex flex-col">
        <section className="mb-4 sm:mb-5 rounded-2xl sm:rounded-[28px] border border-slate-200 bg-slate-50 p-4 sm:p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-800">Despacho de Bodega</h1>
            {esMovil && (
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setMensajeExito(null);
                  setEscanerAbierto(true);
                }}
                className="md:hidden inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm active:scale-95 transition-transform cursor-pointer"
              >
                <QrCode className="h-4 w-4" />
                <span>Escanear QR</span>
              </button>
            )}
          </div>

          <form onSubmit={buscarOrden} className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative min-w-0 flex-1">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <MagnifierIcon className="w-5 h-5 text-slate-400" />
              </div>
              <input
                type="text"
                placeholder="Escanear hash QR o ingresar N° de Orden (ej: 1)..."
                className="w-full rounded-full border border-slate-300 bg-white py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={codigoBusqueda}
                onChange={(e) => setCodigoBusqueda(e.target.value)}
              />
            </div>
            <button
              type="submit"
              disabled={procesando}
              className="shrink-0 rounded-full bg-blue-600 px-5 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50 transition-colors cursor-pointer"
            >
              Buscar Orden
            </button>
          </form>
        </section>

        {error && (
          <div role="alert" className="bg-red-100 text-red-700 p-3 rounded-lg mb-4 text-sm">
            {error}
          </div>
        )}

        {mensajeExito && (
          <div role="status" className="bg-emerald-50 border border-emerald-200 text-emerald-700 p-3 rounded-lg mb-4 text-sm font-medium">
            {mensajeExito}
          </div>
        )}

        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5 overflow-y-auto lg:overflow-hidden">
          {(!esMovil || !ordenActiva) && (
            <div className="border border-slate-200 rounded-xl p-4 flex flex-col max-h-60 lg:max-h-none lg:min-h-0">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-600 mb-3">
              Órdenes Pendientes ({pendientes.length})
            </h2>
            <div className="flex-1 min-h-0 overflow-auto space-y-2 pr-1">
              {pendientes.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-8">
                  No hay órdenes pendientes de retiro.
                </p>
              ) : (
                pendientes.map((orden) => {
                  const seleccionada = ordenActiva?.idVenta === orden.idVenta;
                  return (
                    <button
                      key={orden.idVenta}
                      type="button"
                      onClick={() => {
                        setError(null);
                        setMensajeExito(null);
                        inicializarOrden(orden);
                      }}
                      className={`w-full text-left rounded-lg border p-3 transition-colors cursor-pointer ${
                        seleccionada
                          ? 'border-blue-500 bg-blue-50/60'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800">Venta #{orden.idVenta}</span>
                        <AnimatedBadge status="warning" size="sm">
                          Pendiente
                        </AnimatedBadge>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        Vendedor: {orden.nombreVendedor}
                      </p>
                      <p className="text-xs text-slate-400">{formatearFecha(orden.fechaHora)}</p>
                    </button>
                  );
                })
              )}
            </div>
            </div>
          )}

          <div className="lg:col-span-2 border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col min-h-[260px] lg:min-h-0 overflow-auto">
            {!ordenActiva ? (
              <div className="flex-1 flex items-center justify-center text-sm text-slate-400 text-center p-8">
                Selecciona una orden pendiente o escanea su código QR para gestionar el retiro.
              </div>
            ) : (
              <div className="space-y-5">
                {esMovil && (
                  <button
                    type="button"
                    onClick={() => {
                      setOrdenActiva(null);
                      setCodigoBusqueda('');
                    }}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-blue-700 transition-colors hover:bg-blue-50"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    Volver a órdenes pendientes
                  </button>
                )}
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-200 pb-3">
                  <div>
                    <h2 className="text-xl font-bold text-slate-800">
                      N° Orden #{ordenActiva.idVenta}
                    </h2>
                    <p className="text-xs text-slate-500">
                      Vendedor: {ordenActiva.nombreVendedor} · {formatearFecha(ordenActiva.fechaHora)}
                    </p>
                  </div>
                  <AnimatedBadge
                    status={
                      ordenActiva.estadoVenta === 'E'
                        ? 'success'
                        : ordenActiva.estadoVenta === 'C'
                        ? 'danger'
                        : 'warning'
                    }
                    size="md"
                  >
                    {ordenActiva.estadoVenta === 'E'
                      ? 'Entregada'
                      : ordenActiva.estadoVenta === 'C'
                      ? 'Cancelada'
                      : 'Pendiente'}
                  </AnimatedBadge>
                </div>

                {ordenActiva.productos.length > 0 && (
                  esMovil ? (
                    <section className="space-y-3">
                      <h3 className="text-sm font-semibold text-slate-700">
                        Productos de Inventario
                      </h3>
                      {ordenActiva.productos.map((prod) => {
                        const pendiente = Math.max(
                          0,
                          prod.cantidadSolicitada - prod.cantidadEntregada
                        );
                        const cantidadEntrega = cantidadesEntrega[prod.codProducto] ?? 0;
                        const noEditable = pendiente === 0 || ordenActiva.estadoVenta !== 'P';

                        return (
                          <article
                            key={prod.codProducto}
                            className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm"
                          >
                            <div className="min-w-0">
                              <p className="font-mono text-xs text-slate-500">
                                {prod.codProducto}
                              </p>
                              <h4 className="mt-0.5 break-words font-semibold text-slate-800">
                                {prod.descripcion}
                              </h4>
                            </div>

                            <div className="mt-3 grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-2 text-center">
                              <div>
                                <span className="block text-[10px] font-medium uppercase text-slate-500">
                                  Solicitado
                                </span>
                                <span className="text-sm font-semibold text-slate-800">
                                  {prod.cantidadSolicitada}
                                </span>
                              </div>
                              <div>
                                <span className="block text-[10px] font-medium uppercase text-slate-500">
                                  Entregado
                                </span>
                                <span className="text-sm font-semibold text-slate-800">
                                  {prod.cantidadEntregada}
                                </span>
                              </div>
                              <div>
                                <span className="block text-[10px] font-medium uppercase text-slate-500">
                                  Pendiente
                                </span>
                                <span className="text-sm font-semibold text-slate-800">
                                  {pendiente}
                                </span>
                              </div>
                            </div>

                            <div className="mt-3 flex flex-col items-start gap-2 border-t border-slate-100 pt-3">
                              <span className="text-sm font-medium text-slate-700">
                                A entregar
                              </span>
                              {noEditable ? (
                                <span className="text-xs font-medium text-slate-500">
                                  Completado
                                </span>
                              ) : (
                                <div className="flex h-12 w-full max-w-[16rem] items-center justify-between gap-1 rounded-lg border border-slate-300 bg-white p-1 shadow-sm">
                                  <button
                                    type="button"
                                    aria-label={`Restar una unidad de ${prod.descripcion}`}
                                    disabled={cantidadEntrega <= 0}
                                    onClick={() =>
                                      actualizarCantidadEntrega(
                                        prod.codProducto,
                                        cantidadEntrega - 1,
                                        pendiente
                                      )
                                    }
                                    className="h-10 w-10 rounded-md text-lg font-semibold text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-40"
                                  >
                                    −
                                  </button>
                                  <input
                                    type="number"
                                    inputMode="numeric"
                                    min={0}
                                    max={pendiente}
                                    aria-label={`Cantidad a entregar de ${prod.descripcion}`}
                                    value={cantidadEntrega}
                                    onFocus={(e) => e.currentTarget.select()}
                                    onChange={(e) =>
                                      actualizarCantidadEntrega(
                                        prod.codProducto,
                                        Number(e.target.value),
                                        pendiente
                                      )
                                    }
                                    className="h-10 w-16 border-x border-slate-200 text-center font-semibold tabular-nums outline-none"
                                  />
                                  <button
                                    type="button"
                                    aria-label={`Sumar una unidad de ${prod.descripcion}`}
                                    disabled={cantidadEntrega >= pendiente}
                                    onClick={() =>
                                      actualizarCantidadEntrega(
                                        prod.codProducto,
                                        cantidadEntrega + 1,
                                        pendiente
                                      )
                                    }
                                    className="h-10 w-10 rounded-md text-lg font-semibold text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-40"
                                  >
                                    +
                                  </button>
                                </div>
                              )}
                            </div>
                          </article>
                        );
                      })}
                    </section>
                  ) : (
                    <div className="overflow-x-auto">
                      <h3 className="text-sm font-semibold text-slate-700 mb-2">
                        Productos de Inventario
                      </h3>
                      <table className="w-full min-w-[520px] text-left border-collapse text-sm">
                        <thead>
                          <tr className="bg-slate-100 text-slate-600 text-xs uppercase border-b border-slate-200">
                            <th className="py-2 px-3">Código</th>
                            <th className="py-2 px-3">Producto</th>
                            <th className="py-2 px-3 text-center">Solic.</th>
                            <th className="py-2 px-3 text-center">Entreg.</th>
                            <th className="py-2 px-3 text-center">A Retirar</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {ordenActiva.productos.map((prod) => {
                            const pendiente = Math.max(
                              0,
                              prod.cantidadSolicitada - prod.cantidadEntregada
                            );
                            return (
                              <tr key={prod.codProducto}>
                                <td className="py-2 px-3 font-mono text-xs">
                                  {prod.codProducto}
                                </td>
                                <td className="py-2 px-3 font-medium">{prod.descripcion}</td>
                                <td className="py-2 px-3 text-center">
                                  {prod.cantidadSolicitada}
                                </td>
                                <td className="py-2 px-3 text-center">
                                  {prod.cantidadEntregada}
                                </td>
                                <td className="py-2 px-3 text-center">
                                  {pendiente === 0 || ordenActiva.estadoVenta !== 'P' ? (
                                    <span className="text-xs text-slate-400">Completado</span>
                                  ) : (
                                    <input
                                      type="number"
                                      min={0}
                                      max={pendiente}
                                      value={cantidadesEntrega[prod.codProducto] ?? 0}
                                      onChange={(e) => {
                                        const val = Math.max(
                                          0,
                                          Math.min(pendiente, Number(e.target.value))
                                        );
                                        setCantidadesEntrega((prev) => ({
                                          ...prev,
                                          [prod.codProducto]: val,
                                        }));
                                      }}
                                      className="w-20 border border-slate-300 rounded-md p-1 text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )
                )}

                {ordenActiva.pedidosEspeciales.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold text-slate-700">
                      Pedidos Especiales de Tintometría
                    </h3>
                    {ordenActiva.pedidosEspeciales.map((pe) => (
                      <div
                        key={pe.idPedido}
                        className="flex items-center justify-between border border-slate-200 rounded-lg p-3 text-sm"
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className="w-5 h-5 rounded-full border border-slate-300 shrink-0"
                            style={{ backgroundColor: pe.hexPantone || '#CBD5E1' }}
                          />
                          <div>
                            <div className="font-medium text-slate-800">
                              {pe.nombreTipoPintura} · {pe.nombreFormato}
                            </div>
                            <div className="text-xs text-slate-500">
                              {pe.nombrePantone} · Cant: {pe.cantidad}
                            </div>
                          </div>
                        </div>
                        <AnimatedBadge
                          status={
                            pe.estadoNombre === 'LISTO'
                              ? 'success'
                              : pe.estadoNombre === 'DESPACHADO'
                              ? 'neutral'
                              : 'warning'
                          }
                          size="sm"
                        >
                          {pe.estadoEtiqueta || pe.estadoNombre}
                        </AnimatedBadge>
                      </div>
                    ))}

                    {ordenActiva.estadoVenta === 'P' &&
                      ordenActiva.pedidosEspeciales.some((p) => p.estadoNombre === 'LISTO') && (
                        <label className="flex items-center gap-2 text-sm text-slate-700 pt-1 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={entregarPedidosListos}
                            onChange={(e) => setEntregarPedidosListos(e.target.checked)}
                            className="rounded border-slate-300"
                          />
                          <span>Entregar pedidos especiales marcados como Listos</span>
                        </label>
                      )}
                  </div>
                )}

                {ordenActiva.estadoVenta === 'P' && (
                  <div className="pt-2 border-t border-slate-200 flex justify-end">
                    <button
                      type="button"
                      disabled={procesando}
                      onClick={confirmarDespacho}
                      className="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      {procesando ? 'Procesando despacho...' : 'Confirmar Despacho'}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {escanerAbierto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Escáner de código QR"
          className="fixed inset-0 z-50 flex flex-col bg-slate-950/95 text-white md:hidden"
        >
          <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
            <div className="flex items-center gap-2">
              <QrCode className="h-5 w-5 text-blue-400" />
              <span className="font-semibold">Escanear Orden de Despacho</span>
            </div>
            <button
              type="button"
              aria-label="Cerrar escáner"
              onClick={() => setEscanerAbierto(false)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-slate-800 text-slate-200"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="relative flex flex-1 flex-col items-center justify-center p-4">
            {errorCamara ? (
              <div className="max-w-sm rounded-xl border border-red-500/40 bg-red-950/60 p-4 text-center text-sm text-red-200">
                <p>{errorCamara}</p>
                <button
                  type="button"
                  onClick={() => setEscanerAbierto(false)}
                  className="mt-4 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-slate-900"
                >
                  Volver
                </button>
              </div>
            ) : (
              <>
                <div className="relative aspect-square w-full max-w-xs overflow-hidden rounded-2xl border-2 border-blue-500 shadow-2xl">
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    className="h-full w-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-6 rounded-xl border-2 border-white/70" />
                </div>
                <canvas ref={canvasRef} className="hidden" />
                <p className="mt-4 text-center text-xs text-slate-300">
                  Apunta la cámara trasera al código QR de la orden de compra.
                </p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Despacho;