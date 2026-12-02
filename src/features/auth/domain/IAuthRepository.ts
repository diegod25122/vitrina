import type { DatosRegistro, Usuario } from './Usuario';

/** Puerto de autenticación: el dominio no sabe si es Supabase o Appwrite (DIP) */
export interface IAuthRepository {
  registrar(datos: DatosRegistro): Promise<Usuario>;
  iniciarSesion(email: string, password: string): Promise<Usuario>;
  cerrarSesion(): Promise<void>;
  usuarioActual(): Promise<Usuario | null>;
}
