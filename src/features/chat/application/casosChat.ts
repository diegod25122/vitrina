import { AppError } from '@/shared/domain/AppError';
import type { Usuario } from '@/features/auth/domain/Usuario';
import type { Producto } from '@/features/productos/domain/Producto';
import type { IChatRepository } from '../domain/IChatRepository';
import type { Mensaje } from '../domain/Chat';

export const MAX_CARACTERES = 1000;

/** El cliente inicia (o retoma) la conversación sobre un producto */
export class PreguntarPorProducto {
  constructor(private readonly repo: IChatRepository) {}

  ejecutar(cliente: Usuario, producto: Producto) {
    if (cliente.rol !== 'cliente') throw new AppError('PERMISO', 'Solo los clientes pueden iniciar una consulta.');
    if (cliente.id === producto.vendedorId) throw new AppError('VALIDACION', 'No puedes preguntarte a ti mismo.');
    return this.repo.abrirConversacion({
      productoId: producto.id,
      productoNombre: producto.nombre,
      productoEmoji: producto.emoji,
      clienteId: cliente.id,
      clienteNombre: cliente.nombre,
      vendedorId: producto.vendedorId,
      vendedorNombre: producto.vendedorNombre,
    });
  }
}

export class ObtenerConversaciones {
  constructor(private readonly repo: IChatRepository) {}
  ejecutar(usuarioId: string) {
    return this.repo.listarConversaciones(usuarioId);
  }
  una(id: string) {
    return this.repo.obtenerConversacion(id);
  }
  escuchar(usuarioId: string, alCambiar: () => void) {
    return this.repo.escucharConversaciones(usuarioId, alCambiar);
  }
}

export class ObtenerMensajes {
  constructor(private readonly repo: IChatRepository) {}
  ejecutar(conversacionId: string) {
    return this.repo.listarMensajes(conversacionId);
  }
}

export class EnviarMensaje {
  constructor(private readonly repo: IChatRepository) {}

  ejecutar(conversacionId: string, autorId: string, texto: string): Promise<Mensaje> {
    const contenido = texto.trim();
    if (!contenido) throw new AppError('VALIDACION', 'Escribe un mensaje.');
    if (contenido.length > MAX_CARACTERES) throw new AppError('VALIDACION', `Máximo ${MAX_CARACTERES} caracteres.`);
    return this.repo.enviarMensaje(conversacionId, autorId, contenido);
  }
}

export class EscucharMensajes {
  constructor(private readonly repo: IChatRepository) {}
  ejecutar(conversacionId: string, alRecibir: (m: Mensaje) => void) {
    return this.repo.escucharMensajes(conversacionId, alRecibir);
  }
}
