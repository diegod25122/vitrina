import { supabase } from '@/shared/infra/supabase/cliente';
import { AppError } from '@/shared/domain/AppError';
import type { IAuthRepository } from '../domain/IAuthRepository';
import type { DatosRegistro, Rol, Usuario } from '../domain/Usuario';

export class SupabaseAuthRepository implements IAuthRepository {
  private async perfil(id: string, email: string): Promise<Usuario> {
    const { data, error } = await supabase().from('perfiles').select('id, nombre, rol').eq('id', id).single();
    if (error || !data) throw AppError.desde(error, 'Tu cuenta no tiene perfil.');
    return { id: data.id, nombre: data.nombre, rol: data.rol as Rol, email };
  }

  async registrar(d: DatosRegistro): Promise<Usuario> {
    // El trigger en la base crea el perfil con el nombre y el rol de los metadatos
    const { data, error } = await supabase().auth.signUp({
      email: d.email,
      password: d.password,
      options: { data: { nombre: d.nombre, rol: d.rol } },
    });
    if (error) throw AppError.desde(error, 'No se pudo crear la cuenta.');
    if (!data.session) {
      throw new AppError('VALIDACION', 'Cuenta creada. Confirma tu correo o desactiva "Confirm email" en Supabase.');
    }
    return this.perfil(data.user!.id, d.email);
  }

  async iniciarSesion(email: string, password: string): Promise<Usuario> {
    const { data, error } = await supabase().auth.signInWithPassword({ email, password });
    if (error || !data.user) throw AppError.desde(error, 'No se pudo iniciar sesión.');
    return this.perfil(data.user.id, email);
  }

  async cerrarSesion(): Promise<void> {
    await supabase().auth.signOut();
  }

  async usuarioActual(): Promise<Usuario | null> {
    const { data } = await supabase().auth.getSession();
    const u = data.session?.user;
    if (!u) return null;
    try {
      return await this.perfil(u.id, u.email ?? '');
    } catch {
      return null;
    }
  }
}
