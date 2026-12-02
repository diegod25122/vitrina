// MIGRACIÓN: misma interfaz IProductoRepository, ahora con Appwrite TablesDB
import { ID, Query } from 'react-native-appwrite';
import { appwrite } from '@/shared/infra/appwrite/cliente';
import { AppError } from '@/shared/domain/AppError';
import type { IProductoRepository } from '../domain/IProductoRepository';
import type { NuevoProducto, Producto } from '../domain/Producto';

const TABLA = 'productos';

const aProducto = (f: any): Producto => ({
  id: f.$id,
  vendedorId: f.vendedor_id,
  vendedorNombre: f.vendedor_nombre,
  nombre: f.nombre,
  descripcion: f.descripcion,
  precio: Number(f.precio),
  emoji: f.emoji,
  color: f.color,
  creadoEn: f.$createdAt,
});

export class AppwriteProductoRepository implements IProductoRepository {
  private async filas(queries: string[]) {
    const { tablas, bd } = appwrite();
    try {
      const r: any = await tablas.listRows({ databaseId: bd, tableId: TABLA, queries });
      return (r.rows as any[]).map(aProducto);
    } catch (e) {
      throw AppError.desde(e, 'No se cargaron los productos.');
    }
  }

  listar() {
    return this.filas([Query.orderDesc('$createdAt'), Query.limit(100)]);
  }

  listarDeVendedor(vendedorId: string) {
    return this.filas([Query.equal('vendedor_id', vendedorId), Query.orderDesc('$createdAt'), Query.limit(100)]);
  }

  async obtener(id: string) {
    const { tablas, bd } = appwrite();
    try {
      return aProducto(await tablas.getRow({ databaseId: bd, tableId: TABLA, rowId: id }));
    } catch {
      return null;
    }
  }

  async crear(p: NuevoProducto) {
    const { tablas, bd } = appwrite();
    try {
      const fila = await tablas.createRow({
        databaseId: bd,
        tableId: TABLA,
        rowId: ID.unique(),
        data: {
          vendedor_id: p.vendedorId,
          vendedor_nombre: p.vendedorNombre,
          nombre: p.nombre,
          descripcion: p.descripcion,
          precio: p.precio,
          emoji: p.emoji,
          color: p.color,
        },
      });
      return aProducto(fila);
    } catch (e) {
      throw AppError.desde(e, 'No se publicó el producto.');
    }
  }
}
