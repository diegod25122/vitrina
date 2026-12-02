export interface Conversacion {
  id: string;
  productoId: string;
  productoNombre: string;
  productoEmoji: string;
  clienteId: string;
  clienteNombre: string;
  vendedorId: string;
  vendedorNombre: string;
  ultimoMensaje: string | null;
  actualizadoEn: string;
}

export interface Mensaje {
  id: string;
  conversacionId: string;
  autorId: string;
  contenido: string;
  creadoEn: string;
  pendiente?: boolean; // envío optimista aún sin confirmar
}

export interface DatosConversacion {
  productoId: string;
  productoNombre: string;
  productoEmoji: string;
  clienteId: string;
  clienteNombre: string;
  vendedorId: string;
  vendedorNombre: string;
}

export type Desuscribir = () => void;

/** Regla de dominio: agrega un mensaje sin duplicar y en orden cronológico */
export function agregarMensaje(lista: Mensaje[], nuevo: Mensaje): Mensaje[] {
  if (lista.some((m) => m.id === nuevo.id)) return lista;
  return [...lista, nuevo].sort((a, b) => a.creadoEn.localeCompare(b.creadoEn));
}

/** Reemplaza el mensaje temporal por el confirmado (o lo descarta si ya llegó por realtime) */
export function confirmarMensaje(lista: Mensaje[], idTemporal: string, real: Mensaje): Mensaje[] {
  const sinTemporal = lista.filter((m) => m.id !== idTemporal);
  return agregarMensaje(sinTemporal, real);
}
