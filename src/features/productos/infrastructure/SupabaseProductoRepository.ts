import { supabase } from '@/shared/infra/supabase/cliente';
import { AppError } from '@/shared/domain/AppError';
import type { IProductoRepository } from '../domain/IProductoRepository';
import type { NuevoProducto, Producto } from '../domain/Producto';

const aProducto = (f: any): Producto => ({
  id: f.id,
  vendedorId: f.vendedor_id,
  vendedorNombre: f.vendedor_nombre,
  nombre: f.nombre,
  descripcion: f.descripcion,
  precio: Number(f.precio),
  emoji: f.emoji,
  color: f.color,
  creadoEn: f.created_at,
});

export class SupabaseProductoRepository implements IProductoRepository {
  async listar() {
    const { data, error } = await supabase().from('productos').select('*').order('created_at', { ascending: false });
    if (error) throw AppError.desde(error, 'No se cargaron los productos.');
    return data.map(aProducto);
  }

  async listarDeVendedor(vendedorId: string) {
    const { data, error } = await supabase().from('productos').select('*').eq('vendedor_id', vendedorId).order('created_at', { ascending: false });
    if (error) throw AppError.desde(error, 'No se cargaron tus productos.');
    return data.map(aProducto);
  }

  async obtener(id: string) {
    const { data, error } = await supabase().from('productos').select('*').eq('id', id).maybeSingle();
    if (error) throw AppError.desde(error, 'No se encontró el producto.');
    return data ? aProducto(data) : null;
  }

  async crear(p: NuevoProducto) {
    const { data, error } = await supabase()
      .from('productos')
      .insert({
        vendedor_id: p.vendedorId,
        vendedor_nombre: p.vendedorNombre,
        nombre: p.nombre,
        descripcion: p.descripcion,
        precio: p.precio,
        emoji: p.emoji,
        color: p.color,
      })
      .select('*')
      .single();
    if (error) throw AppError.desde(error, 'No se publicó el producto.');
    return aProducto(data);
  }
}
