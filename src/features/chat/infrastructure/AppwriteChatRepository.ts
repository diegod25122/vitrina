// MIGRACIÓN: misma interfaz IChatRepository, ahora con Appwrite TablesDB + Realtime.
// Los casos de uso y las pantallas no cambian.
import { ID, Query } from 'react-native-appwrite';
import { Platform } from 'react-native';
import { appwrite, suscribir } from '@/shared/infra/appwrite/cliente';
import { AppError } from '@/shared/domain/AppError';
import type { IChatRepository } from '../domain/IChatRepository';
import type { Conversacion, DatosConversacion, Mensaje } from '../domain/Chat';

const CONVERSACIONES = 'conversaciones';
const MENSAJES = 'mensajes';

const aConversacion = (f: any): Conversacion => ({
  id: f.$id,
  productoId: f.producto_id,
  productoNombre: f.producto_nombre,
  productoEmoji: f.producto_emoji,
  clienteId: f.cliente_id,
  clienteNombre: f.cliente_nombre,
  vendedorId: f.vendedor_id,
  vendedorNombre: f.vendedor_nombre,
  ultimoMensaje: f.ultimo_mensaje ?? null,
  actualizadoEn: f.actualizado_en ?? f.$updatedAt,
});

const aMensaje = (f: any): Mensaje => ({
  id: f.$id,
  conversacionId: f.conversacion_id,
  autorId: f.autor_id,
  contenido: f.contenido,
  creadoEn: f.$createdAt,
});

const esCreacion = (eventos: string[]) => eventos.some((e) => e.endsWith('.create'));

// En el navegador el websocket de Appwrite no envía la sesión (no admite cabeceras),
// así que allí se complementa Realtime con una consulta corta cada pocos segundos.
const EN_WEB = Platform.OS === 'web';
function respaldoWeb(cadaMs: number, tarea: () => Promise<void> | void): () => void {
  if (!EN_WEB) return () => {};
  const id = setInterval(() => {
    Promise.resolve(tarea()).catch(() => {});
  }, cadaMs);
  return () => clearInterval(id);
}

export class AppwriteChatRepository implements IChatRepository {
  async abrirConversacion(d: DatosConversacion) {
    const { tablas, bd } = appwrite();
    try {
      const existente: any = await tablas.listRows({
        databaseId: bd,
        tableId: CONVERSACIONES,
        queries: [Query.equal('producto_id', d.productoId), Query.equal('cliente_id', d.clienteId), Query.limit(1)],
      });
      if (existente.rows.length) return aConversacion(existente.rows[0]);

      const fila = await tablas.createRow({
        databaseId: bd,
        tableId: CONVERSACIONES,
        rowId: ID.unique(),
        data: {
          producto_id: d.productoId,
          producto_nombre: d.productoNombre,
          producto_emoji: d.productoEmoji,
          cliente_id: d.clienteId,
          cliente_nombre: d.clienteNombre,
          vendedor_id: d.vendedorId,
          vendedor_nombre: d.vendedorNombre,
          ultimo_mensaje: null,
          actualizado_en: new Date().toISOString(),
        },
      });
      return aConversacion(fila);
    } catch (e) {
      throw AppError.desde(e, 'No se pudo abrir la conversación.');
    }
  }

  async listarConversaciones(usuarioId: string) {
    const { tablas, bd } = appwrite();
    try {
      const r: any = await tablas.listRows({
        databaseId: bd,
        tableId: CONVERSACIONES,
        queries: [
          Query.or([Query.equal('cliente_id', usuarioId), Query.equal('vendedor_id', usuarioId)]),
          Query.orderDesc('actualizado_en'),
          Query.limit(100),
        ],
      });
      return (r.rows as any[]).map(aConversacion);
    } catch (e) {
      throw AppError.desde(e, 'No se cargaron tus chats.');
    }
  }

  async obtenerConversacion(id: string) {
    const { tablas, bd } = appwrite();
    try {
      return aConversacion(await tablas.getRow({ databaseId: bd, tableId: CONVERSACIONES, rowId: id }));
    } catch {
      return null;
    }
  }

  async listarMensajes(conversacionId: string) {
    const { tablas, bd } = appwrite();
    try {
      const r: any = await tablas.listRows({
        databaseId: bd,
        tableId: MENSAJES,
        queries: [Query.equal('conversacion_id', conversacionId), Query.orderAsc('$createdAt'), Query.limit(500)],
      });
      return (r.rows as any[]).map(aMensaje);
    } catch (e) {
      throw AppError.desde(e, 'No se cargaron los mensajes.');
    }
  }

  async enviarMensaje(conversacionId: string, autorId: string, contenido: string) {
    const { tablas, bd } = appwrite();
    try {
      const fila = await tablas.createRow({
        databaseId: bd,
        tableId: MENSAJES,
        rowId: ID.unique(),
        data: { conversacion_id: conversacionId, autor_id: autorId, contenido },
      });
      // En Supabase esto lo hace un trigger; en Appwrite se actualiza desde aquí
      await tablas.updateRow({
        databaseId: bd,
        tableId: CONVERSACIONES,
        rowId: conversacionId,
        data: { ultimo_mensaje: contenido.slice(0, 120), actualizado_en: new Date().toISOString() },
      });
      return aMensaje(fila);
    } catch (e) {
      throw AppError.desde(e, 'No se envió el mensaje.');
    }
  }

  escucharMensajes(conversacionId: string, alRecibir: (m: Mensaje) => void) {
    const { bd } = appwrite();
    const cancelar = suscribir(`tablesdb.${bd}.tables.${MENSAJES}.rows`, ({ events, payload }) => {
      if (esCreacion(events) && payload?.conversacion_id === conversacionId) alRecibir(aMensaje(payload));
    });
    // agregarMensaje (dominio) descarta los repetidos, así que no se duplican
    const cancelarRespaldo = respaldoWeb(2000, async () => {
      (await this.listarMensajes(conversacionId)).forEach(alRecibir);
    });
    return () => {
      cancelar();
      cancelarRespaldo();
    };
  }

  escucharConversaciones(usuarioId: string, alCambiar: () => void) {
    const { bd } = appwrite();
    const cancelar = suscribir(`tablesdb.${bd}.tables.${CONVERSACIONES}.rows`, ({ payload }) => {
      if (payload?.cliente_id === usuarioId || payload?.vendedor_id === usuarioId) alCambiar();
    });
    const cancelarRespaldo = respaldoWeb(4000, alCambiar);
    return () => {
      cancelar();
      cancelarRespaldo();
    };
  }
}