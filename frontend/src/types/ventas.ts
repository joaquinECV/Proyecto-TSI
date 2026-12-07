export interface Producto {
  idProducto: number;
  codProducto: string;
  descripcion: string;
  idCategoria: number;
  nombreCategoria: string;
  idTipoProducto?: number | null;
  nombreTipoProducto?: string | null;
  idTipoPintura?: number | null;
  nombreTipoPintura?: string | null;
  idFormato?: number | null;
  codigoFormato?: string | null;
  nombreFormato?: string | null;
  idPantone?: number | null;
  nombrePantone?: string | null;
  hexPantone?: string | null;
  precio: number;
  stockActual: number;
  stockMinimo: number;
}

export interface TipoPintura {
  idTipoPintura: number;
  nombre: string;
}

export interface Categoria {
  idCategoria: number;
  nombre: string;
}

export interface TipoProducto {
  idTipoProducto: number;
  nombre: string;
  categoria?: Categoria | null;
}

export interface Formato {
  idFormato: number;
  codigo: string;
  nombre: string;
}

export interface ColorPantone {
  idPantone?: number;
  nombre: string;
  hex: string;
}

export interface TipoMovimiento {
  idTipoMovimiento: number;
  nombre: string;
  descripcion?: string | null;
}

export interface ItemCarritoFisico {
  producto: Producto;
  cantidad: number;
}

export interface ItemPedidoEspecial {
  idTemp: string;
  idCategoria?: number;
  nombreCategoria?: string;
  idTipoPintura: number;
  nombreTipoPintura: string;
  idFormato: number;
  nombreFormato: string;
  idPantone?: number;
  nombrePantone: string;
  hexPantone: string;
  descripcionColor: string;
  cantidad: number;
  precioUnitario?: number;
}

export interface DetalleVentaResponse {
  idDetalle?: number;
  codProducto: string;
  descripcion?: string;
  cantidadSolicitada: number;
  cantidadEntregada?: number;
  precioUnitario: number;
  subtotal?: number;
}

export interface PedidoEspecialResponse {
  idPedido: number;
  idVenta: number;
  hashQr?: string | null;
  codigoEspecificacion?: string | null;
  idTipoPintura: number | null;
  nombreTipoPintura: string;
  idFormato: number | null;
  codigoFormato: string | null;
  nombreFormato: string;
  idPantone: number | null;
  nombrePantone: string;
  hexPantone: string;
  cantidad: number;
  precioUnitario?: number | null;
  estadoCodigo: string;
  estadoNombre: string;
  estadoEtiqueta: string;
  fechaVenta?: string | null;
  nombreVendedor?: string | null;
}

export interface VentaResponse {
  idVenta: number;
  nombreVendedor: string;
  fechaHora: string;
  totalVenta: number;
  hashQr: string;
  estadoVenta: string;
  detalles?: DetalleVentaResponse[];
  pedidosEspeciales?: PedidoEspecialResponse[];
}

export interface QrResponse {
  hashQr: string;
  qrBase64: string;
}

export interface DetalleRetiroResponse {
  codProducto: string;
  descripcion: string;
  cantidadSolicitada: number;
  cantidadEntregada: number;
}

export interface OrdenQrResponse {
  idVenta: number;
  hashQr: string;
  estadoVenta: string;
  fechaHora: string;
  nombreVendedor: string;
  productos: DetalleRetiroResponse[];
  pedidosEspeciales: PedidoEspecialResponse[];
}

export interface DespachoResponse {
  mensaje: string;
  despachoCompleto: boolean;
  orden: OrdenQrResponse;
}

export interface MermaResponse {
  mensaje: string;
  codProducto: string;
  descripcionProducto: string;
  tipoMovimiento: string;
  cantidadAfectada: number;
  stockResultante: number;
  fechaMovimiento: string;
}

export interface MovimientoResponse {
  idMovimiento: number;
  fechaMovimiento: string;
  descripcionTipoMovimiento: string;
  codProducto: string;
  descripcionProducto: string;
  cantidadAfectada: number;
  nombreTrabajador: string;
}

export interface DashboardResumen {
  ventasHoy: number;
  ingresosHoy: number;
  ordenesPendientesDespacho: number;
  pedidosEspecialesPendientes: number;
  pedidosEspecialesListos: number;
  totalProductosCatalogo: number;
  cantidadStockCritico: number;
  productosStockCritico: Producto[];
  ultimosMovimientos: MovimientoResponse[];
}