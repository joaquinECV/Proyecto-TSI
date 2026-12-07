export type RolUsuario =
  | 'ROLE_GERENTE'
  | 'ROLE_JEFE_BODEGA'
  | 'ROLE_OPERARIO_BODEGA'
  | 'ROLE_VENDEDOR';

export interface UsuarioSesion {
  idUsuario: number;
  rut: string;
  nombreCompleto: string;
  rol: RolUsuario;
  activo: boolean;
}