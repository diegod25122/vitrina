import { useCallback, useEffect, useState } from 'react';
import { casos } from '@/shared/di/contenedor';
import { AppError } from '@/shared/domain/AppError';
import type { Conversacion } from '../domain/Chat';

/** Bandeja de chats que se actualiza sola con Realtime */
export function useConversaciones(usuarioId: string | undefined) {
  const [conversaciones, setConversaciones] = useState<Conversacion[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const recargar = useCallback(async () => {
    if (!usuarioId) return;
    try {
      setConversaciones(await casos.conversaciones.ejecutar(usuarioId));
      setError(null);
    } catch (e) {
      setError(AppError.desde(e).message);
    } finally {
      setCargando(false);
    }
  }, [usuarioId]);

  useEffect(() => {
    if (!usuarioId) return;
    recargar();
    const desuscribir = casos.conversaciones.escuchar(usuarioId, recargar);
    return desuscribir;
  }, [usuarioId, recargar]);

  return { conversaciones, cargando, error, recargar };
}
