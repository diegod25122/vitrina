export interface Producto {
  id: string;
  vendedorId: string;
  vendedorNombre: string;
  nombre: string;
  descripcion: string;
  precio: number;
  emoji: string;
  color: string;
  creadoEn: string;
}

export interface NuevoProducto {
  vendedorId: string;
  vendedorNombre: string;
  nombre: string;
  descripcion: string;
  precio: number;
  emoji: string;
  color: string;
}

export const formatearPrecio = (p: number) => `$${p.toFixed(2)}`;
