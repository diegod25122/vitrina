import type { NuevoProducto, Producto } from './Producto';

/** ISP: interfaz pequeña, solo lo que necesitan los casos de uso de productos */
export interface IProductoRepository {
  listar(): Promise<Producto[]>;
  listarDeVendedor(vendedorId: string): Promise<Producto[]>;
  obtener(id: string): Promise<Producto | null>;
  crear(datos: NuevoProducto): Promise<Producto>;
}
