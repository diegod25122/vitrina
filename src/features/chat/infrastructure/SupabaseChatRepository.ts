// Implementación con Supabase Realtime (postgres_changes)
import { supabase } from '@/shared/infra/supabase/cliente';
import { AppError } from '@/shared/domain/AppError';
import type { IChatRepository } from '../domain/IChatRepository';
import type { Conversacion, DatosConversacion, Mensaje } from '../domain/Chat';

const aConversacion = (f: any): Conversacion => ({
  id: f.id,
  productoId: f.producto_id,
  productoNombre: f.producto_nombre,
  productoEmoji: f.producto_emoji,
  clienteId: f.cliente_id,
  clienteNombre: f.cliente_nombre,
  vendedorId: f.vendedor_id,
  vendedorNombre: f.vendedor_nombre,
  ultimoMensaje: f.ultimo_mensaje,
  actualizadoEn: f.actualizado_en,
});

const aMensaje = (f: any): Mensaje => ({
  id: f.id,
  conversacionId: f.conversacion_id,
  autorId: f.autor_id,
  contenido: f.contenido,
  creadoEn: f.created_at,
});

export class SupabaseChatRepository implements IChatRepository {
  async abrirConversacion(d: DatosConversacion) {
    const existente = await supabase()
      .from('conversaciones')
      .select('*')
      .eq('producto_id', d.productoId)
      .eq('cliente_id', d.clienteId)
      .maybeSingle();
    if (existente.data) return aConversacion(existente.data);

    const { data, error } = await supabase()
      .from('conversaciones')
      .insert({
        producto_id: d.productoId,
        producto_nombre: d.productoNombre,
        producto_emoji: d.productoEmoji,
        cliente_id: d.clienteId,
        cliente_nombre: d.clienteNombre,
        vendedor_id: d.vendedorId,
        vendedor_nombre: d.vendedorNombre,
      })
      .select('*')
      .single();
    if (error) throw AppError.desde(error, 'No se pudo abrir la conversación.');
    return aConversacion(data);
  }

  async listarConversaciones(usuarioId: string) {
    const { data, error } = await supabase()
      .from('conversaciones')
      .select('*')
      .or(`cliente_id.eq.${usuarioId},vendedor_id.eq.${usuarioId}`)
      .order('actualizado_en', { ascending: false });
    if (error) throw AppError.desde(error, 'No se cargaron tus chats.');
    return data.map(aConversacion);
  }

  async obtenerConversacion(id: string) {
    const { data, error } = await supabase().from('conversaciones').select('*').eq('id', id).maybeSingle();
    if (error) throw AppError.desde(error, 'No se encontró el chat.');
    return data ? aConversacion(data) : null;
  }

  async listarMensajes(conversacionId: string) {
    const { data, error } = await supabase()
      .from('mensajes')
      .select('*')
      .eq('conversacion_id', conversacionId)
      .order('created_at', { ascending: true });
    if (error) throw AppError.desde(error, 'No se cargaron los mensajes.');
    return data.map(aMensaje);
  }

  async enviarMensaje(conversacionId: string, autorId: string, contenido: string) {
    const { data, error } = await supabase()
      .from('mensajes')
      .insert({ conversacion_id: conversacionId, autor_id: autorId, contenido })
      .select('*')
      .single();
    if (error) throw AppError.desde(error, 'No se envió el mensaje.');
    return aMensaje(data);
  }

  escucharMensajes(conversacionId: string, alRecibir: (m: Mensaje) => void) {
    const canal = supabase()
      .channel(`mensajes-${conversacionId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'mensajes', filter: `conversacion_id=eq.${conversacionId}` },
        (payload) => alRecibir(aMensaje(payload.new)),
      )
      .subscribe();
    return () => {
      supabase().removeChannel(canal);
    };
  }

  escucharConversaciones(usuarioId: string, alCambiar: () => void) {
    // RLS solo entrega las conversaciones donde participa el usuario
    const canal = supabase()
      .channel(`conversaciones-${usuarioId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'conversaciones' }, () => alCambiar())
      .subscribe();
    return () => {
      supabase().removeChannel(canal);
    };
  }
}
