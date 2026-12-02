import { useCallback, useEffect, useState } from 'react';
import { casos } from '@/shared/di/contenedor';
import { AppError } from '@/shared/domain/AppError';
import type { Producto } from '../domain/Producto';

/** Lista de productos (todos o los de un vendedor) */
export function useProductos(vendedorId?: string) {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const recargar = useCallback(async () => {
    setError(null);
    try {
      const lista = vendedorId ? await casos.listarProductos.deVendedor(vendedorId) : await casos.listarProductos.ejecutar();
      setProductos(lista);
    } catch (e) {
      setError(AppError.desde(e).message);
    } finally {
      setCargando(false);
    }
  }, [vendedorId]);

  useEffect(() => {
    recargar();
  }, [recargar]);

  return { productos, cargando, error, recargar };
}

export function useProducto(id: string) {
  const [producto, setProducto] = useState<Producto | null>(null);
  const [cargando, setCargando] = useState(true);
  useEffect(() => {
    casos.listarProductos
      .obtener(id)
      .then(setProducto)
      .catch(() => setProducto(null))
      .finally(() => setCargando(false));
  }, [id]);
  return { producto, cargando };
}
