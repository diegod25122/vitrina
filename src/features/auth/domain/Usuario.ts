export type Rol = 'vendedor' | 'cliente';

export interface Usuario {
  id: string;
  nombre: string;
  email: string;
  rol: Rol;
}

export interface DatosRegistro {
  nombre: string;
  email: string;
  password: string;
  rol: Rol;
}

export const NOMBRE_ROL: Record<Rol, string> = { vendedor: 'Vendedor', cliente: 'Cliente' };
