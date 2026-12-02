import { AppError } from '@/shared/domain/AppError';
import type { IProductoRepository } from '../domain/IProductoRepository';
import type { NuevoProducto } from '../domain/Producto';

export class ListarProductos {
  constructor(private readonly repo: IProductoRepository) {}
  ejecutar() {
    return this.repo.listar();
  }
  deVendedor(vendedorId: string) {
    return this.repo.listarDeVendedor(vendedorId);
  }
  obtener(id: string) {
    return this.repo.obtener(id);
  }
}

export class PublicarProducto {
  constructor(private readonly repo: IProductoRepository) {}

  ejecutar(p: NuevoProducto) {
    const nombre = p.nombre.trim();
    const descripcion = p.descripcion.trim();
    if (nombre.length < 3) throw new AppError('VALIDACION', 'El nombre del producto es muy corto.');
    if (descripcion.length < 10) throw new AppError('VALIDACION', 'Describe el producto (mínimo 10 caracteres).');
    if (!Number.isFinite(p.precio) || p.precio <= 0) throw new AppError('VALIDACION', 'El precio debe ser mayor a 0.');
    if (p.precio > 100000) throw new AppError('VALIDACION', 'El precio es demasiado alto.');
    return this.repo.crear({ ...p, nombre, descripcion, precio: Math.round(p.precio * 100) / 100 });
  }
}
