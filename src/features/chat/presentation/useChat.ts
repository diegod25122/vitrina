import { useCallback, useEffect, useState } from 'react';
import { casos } from '@/shared/di/contenedor';
import { AppError } from '@/shared/domain/AppError';
import { agregarMensaje, confirmarMensaje, type Conversacion, type Mensaje } from '../domain/Chat';

/** Mensajes en tiempo real con envío optimista */
export function useChat(conversacionId: string, usuarioId: string | undefined) {
  const [conversacion, setConversacion] = useState<Conversacion | null>(null);
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let activo = true;
    (async () => {
      try {
        const [conv, lista] = await Promise.all([casos.conversaciones.una(conversacionId), casos.mensajes.ejecutar(conversacionId)]);
        if (!activo) return;
        setConversacion(conv);
        setMensajes(lista);
      } catch (e) {
        if (activo) setError(AppError.desde(e).message);
      } finally {
        if (activo) setCargando(false);
      }
    })();
    // Realtime: cada mensaje nuevo llega aquí, sin duplicarse
    const desuscribir = casos.escuchar.ejecutar(conversacionId, (m) => setMensajes((prev) => agregarMensaje(prev, m)));
    return () => {
      activo = false;
      desuscribir();
    };
  }, [conversacionId]);

  const enviar = useCallback(
    async (texto: string) => {
      if (!usuarioId) return;
      setError(null);
      const temporal: Mensaje = {
        id: `tmp-${Date.now()}`,
        conversacionId,
        autorId: usuarioId,
        contenido: texto.trim(),
        creadoEn: new Date().toISOString(),
        pendiente: true,
      };
      setMensajes((prev) => agregarMensaje(prev, temporal));
      try {
        const real = await casos.enviar.ejecutar(conversacionId, usuarioId, texto);
        setMensajes((prev) => confirmarMensaje(prev, temporal.id, real));
      } catch (e) {
        setMensajes((prev) => prev.filter((m) => m.id !== temporal.id));
        setError(AppError.desde(e).message);
        throw e;
      }
    },
    [conversacionId, usuarioId],
  );

  return { conversacion, mensajes, cargando, error, enviar };
}
