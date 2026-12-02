// =====================================================================
// Raíz de composición (Inyección de dependencias · DIP)
// Aquí, y SOLO aquí, se decide qué tecnología usa la app.
// Migrar de Supabase a Appwrite = cambiar EXPO_PUBLIC_BACKEND en el .env.
// =====================================================================
import type { IAuthRepository } from '@/features/auth/domain/IAuthRepository';
import type { IProductoRepository } from '@/features/productos/domain/IProductoRepository';
import type { IChatRepository } from '@/features/chat/domain/IChatRepository';

import { SupabaseAuthRepository } from '@/features/auth/infrastructure/SupabaseAuthRepository';
import { SupabaseProductoRepository } from '@/features/productos/infrastructure/SupabaseProductoRepository';
import { SupabaseChatRepository } from '@/features/chat/infrastructure/SupabaseChatRepository';

import { AppwriteAuthRepository } from '@/features/auth/infrastructure/AppwriteAuthRepository';
import { AppwriteProductoRepository } from '@/features/productos/infrastructure/AppwriteProductoRepository';
import { AppwriteChatRepository } from '@/features/chat/infrastructure/AppwriteChatRepository';

import { CerrarSesion, IniciarSesion, ObtenerSesion, RegistrarUsuario } from '@/features/auth/application/casosAuth';
import { ListarProductos, PublicarProducto } from '@/features/productos/application/casosProductos';
import {
  EnviarMensaje,
  EscucharMensajes,
  ObtenerConversaciones,
  ObtenerMensajes,
  PreguntarPorProducto,
} from '@/features/chat/application/casosChat';

export type Backend = 'supabase' | 'appwrite';

type Repositorios = { auth: IAuthRepository; productos: IProductoRepository; chat: IChatRepository };

const fabricas: Record<Backend, () => Repositorios> = {
  supabase: () => ({
    auth: new SupabaseAuthRepository(),
    productos: new SupabaseProductoRepository(),
    chat: new SupabaseChatRepository(),
  }),
  appwrite: () => ({
    auth: new AppwriteAuthRepository(),
    productos: new AppwriteProductoRepository(),
    chat: new AppwriteChatRepository(),
  }),
};

export const BACKEND: Backend = process.env.EXPO_PUBLIC_BACKEND === 'appwrite' ? 'appwrite' : 'supabase';

const repos = fabricas[BACKEND]();

export const casos = {
  registrar: new RegistrarUsuario(repos.auth),
  iniciarSesion: new IniciarSesion(repos.auth),
  cerrarSesion: new CerrarSesion(repos.auth),
  obtenerSesion: new ObtenerSesion(repos.auth),

  listarProductos: new ListarProductos(repos.productos),
  publicarProducto: new PublicarProducto(repos.productos),

  preguntar: new PreguntarPorProducto(repos.chat),
  conversaciones: new ObtenerConversaciones(repos.chat),
  mensajes: new ObtenerMensajes(repos.chat),
  enviar: new EnviarMensaje(repos.chat),
  escuchar: new EscucharMensajes(repos.chat),
};
