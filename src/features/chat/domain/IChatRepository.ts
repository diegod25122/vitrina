import type { Conversacion, DatosConversacion, Desuscribir, Mensaje } from './Chat';

/**
 * Puerto del chat en tiempo real. Supabase Realtime y Appwrite Realtime
 * lo implementan igual: los casos de uso no cambian al migrar (OCP + LSP).
 */
export interface IChatRepository {
  abrirConversacion(datos: DatosConversacion): Promise<Conversacion>;
  listarConversaciones(usuarioId: string): Promise<Conversacion[]>;
  obtenerConversacion(id: string): Promise<Conversacion | null>;
  listarMensajes(conversacionId: string): Promise<Mensaje[]>;
  enviarMensaje(conversacionId: string, autorId: string, contenido: string): Promise<Mensaje>;
  escucharMensajes(conversacionId: string, alRecibir: (m: Mensaje) => void): Desuscribir;
  escucharConversaciones(usuarioId: string, alCambiar: () => void): Desuscribir;
}
