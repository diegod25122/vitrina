/// <reference types="jest" />
// Pruebas de las capas domain y application con un repositorio falso:
// demuestran que los casos de uso no dependen de Supabase ni de Appwrite (DIP + LSP).
import { agregarMensaje, confirmarMensaje, type Conversacion, type Mensaje } from '../features/chat/domain/Chat';
import type { IChatRepository } from '../features/chat/domain/IChatRepository';
import { EnviarMensaje, PreguntarPorProducto } from '../features/chat/application/casosChat';
import { RegistrarUsuario } from '../features/auth/application/casosAuth';
import { PublicarProducto } from '../features/productos/application/casosProductos';
import type { Producto } from '../features/productos/domain/Producto';

const m = (id: string, creadoEn: string): Mensaje => ({ id, conversacionId: 'c1', autorId: 'u1', contenido: id, creadoEn });

class ChatEnMemoria implements IChatRepository {
  enviados: string[] = [];
  async abrirConversacion(d: any): Promise<Conversacion> {
    return { id: 'c1', ultimoMensaje: null, actualizadoEn: '', ...d };
  }
  async listarConversaciones() {
    return [];
  }
  async obtenerConversacion() {
    return null;
  }
  async listarMensajes() {
    return [];
  }
  async enviarMensaje(c: string, a: string, contenido: string) {
    this.enviados.push(contenido);
    return { id: 'm1', conversacionId: c, autorId: a, contenido, creadoEn: '2026-01-01T00:00:00Z' };
  }
  escucharMensajes() {
    return () => {};
  }
  escucharConversaciones() {
    return () => {};
  }
}

const producto: Producto = {
  id: 'p1', vendedorId: 'v1', vendedorNombre: 'Vera', nombre: 'Audífonos', descripcion: 'Inalámbricos', precio: 50, emoji: '🎧', color: '#5B4BFF', creadoEn: '',
};

describe('Reglas del chat (dominio)', () => {
  it('ordena los mensajes y no duplica el mismo id', () => {
    let l = agregarMensaje([], m('b', '2026-01-01T10:00:02Z'));
    l = agregarMensaje(l, m('a', '2026-01-01T10:00:01Z'));
    l = agregarMensaje(l, m('b', '2026-01-01T10:00:02Z'));
    expect(l.map((x) => x.id)).toEqual(['a', 'b']);
  });
  it('reemplaza el mensaje temporal por el confirmado', () => {
    const l = [m('tmp-1', '2026-01-01T10:00:00Z')];
    expect(confirmarMensaje(l, 'tmp-1', m('real', '2026-01-01T10:00:01Z')).map((x) => x.id)).toEqual(['real']);
  });
  it('si el mensaje real ya llegó por realtime, no se duplica', () => {
    const l = [m('tmp-1', '2026-01-01T10:00:00Z'), m('real', '2026-01-01T10:00:01Z')];
    expect(confirmarMensaje(l, 'tmp-1', m('real', '2026-01-01T10:00:01Z')).map((x) => x.id)).toEqual(['real']);
  });
});

describe('Casos de uso con un repositorio falso', () => {
  it('EnviarMensaje recorta y rechaza mensajes vacíos', async () => {
    const repo = new ChatEnMemoria();
    const caso = new EnviarMensaje(repo);
    await caso.ejecutar('c1', 'u1', '   hola   ');
    expect(repo.enviados).toEqual(['hola']);
    expect(() => caso.ejecutar('c1', 'u1', '   ')).toThrow('Escribe un mensaje');
  });
  it('solo un cliente puede preguntar por un producto', async () => {
    const caso = new PreguntarPorProducto(new ChatEnMemoria());
    expect(() => caso.ejecutar({ id: 'v2', nombre: 'Otro', email: '', rol: 'vendedor' }, producto)).toThrow('Solo los clientes');
    const conv = await caso.ejecutar({ id: 'c9', nombre: 'Carla', email: '', rol: 'cliente' }, producto);
    expect(conv.vendedorId).toBe('v1');
    expect(conv.productoNombre).toBe('Audífonos');
  });
  it('RegistrarUsuario valida los datos antes de llamar al backend', () => {
    const caso = new RegistrarUsuario({} as any);
    expect(() => caso.ejecutar({ nombre: 'A', email: 'a@b.com', password: '12345678', rol: 'cliente' })).toThrow('nombre');
    expect(() => caso.ejecutar({ nombre: 'Ana', email: 'malo', password: '12345678', rol: 'cliente' })).toThrow('correo');
    expect(() => caso.ejecutar({ nombre: 'Ana', email: 'a@b.com', password: '123', rol: 'cliente' })).toThrow('8 caracteres');
  });
  it('PublicarProducto exige precio mayor a 0', () => {
    const caso = new PublicarProducto({} as any);
    expect(() => caso.ejecutar({ ...producto, precio: 0 })).toThrow('precio');
  });
});
