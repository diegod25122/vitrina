import { Redirect } from 'expo-router';
import { useSesion } from '@/features/auth/presentation/sesionStore';

export default function Inicio() {
  const { usuario, listo } = useSesion();
  if (!listo) return null;
  if (!usuario) return <Redirect href="/login" />;
  return <Redirect href={usuario.rol === 'vendedor' ? '/bandeja' : '/catalogo'} />;
}
