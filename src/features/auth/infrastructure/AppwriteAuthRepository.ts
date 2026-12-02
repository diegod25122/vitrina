// MIGRACIÓN: misma interfaz IAuthRepository, ahora con Appwrite Account + TablesDB
import { ID } from 'react-native-appwrite';
import { appwrite } from '@/shared/infra/appwrite/cliente';
import { AppError } from '@/shared/domain/AppError';
import type { IAuthRepository } from '../domain/IAuthRepository';
import type { DatosRegistro, Rol, Usuario } from '../domain/Usuario';

export class AppwriteAuthRepository implements IAuthRepository {
  private async perfil(id: string, email: string): Promise<Usuario> {
    const { tablas, bd } = appwrite();
    const fila: any = await tablas.getRow({ databaseId: bd, tableId: 'perfiles', rowId: id });
    return { id, nombre: fila.nombre, rol: fila.rol as Rol, email };
  }

  private async cerrarSesionPrevia() {
    try {
      await appwrite().cuenta.deleteSession({ sessionId: 'current' });
    } catch {
      /* no había sesión */
    }
  }

  async registrar(d: DatosRegistro): Promise<Usuario> {
    const { cuenta, tablas, bd } = appwrite();
    try {
      await this.cerrarSesionPrevia();
      const usuario = await cuenta.create({ userId: ID.unique(), email: d.email, password: d.password, name: d.nombre });
      await cuenta.createEmailPasswordSession({ email: d.email, password: d.password });
      // El perfil usa el mismo id del usuario (equivale al trigger de Supabase)
      await tablas.createRow({
        databaseId: bd,
        tableId: 'perfiles',
        rowId: usuario.$id,
        data: { nombre: d.nombre, rol: d.rol, email: d.email },
      });
      return { id: usuario.$id, nombre: d.nombre, rol: d.rol, email: d.email };
    } catch (e) {
      throw AppError.desde(e, 'No se pudo crear la cuenta.');
    }
  }

  async iniciarSesion(email: string, password: string): Promise<Usuario> {
    const { cuenta } = appwrite();
    try {
      await this.cerrarSesionPrevia();
      await cuenta.createEmailPasswordSession({ email, password });
      const u = await cuenta.get();
      return await this.perfil(u.$id, u.email);
    } catch (e) {
      throw AppError.desde(e, 'No se pudo iniciar sesión.');
    }
  }

  async cerrarSesion(): Promise<void> {
    await this.cerrarSesionPrevia();
  }

  async usuarioActual(): Promise<Usuario | null> {
    try {
      const u = await appwrite().cuenta.get();
      return await this.perfil(u.$id, u.email);
    } catch {
      return null;
    }
  }
}
