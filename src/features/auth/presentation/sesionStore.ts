import { create } from 'zustand';
import type { Usuario } from '../domain/Usuario';

type Estado = {
  usuario: Usuario | null;
  listo: boolean;
  setUsuario: (u: Usuario | null) => void;
};

/** Estado global de la sesión (presentación) */
export const useSesion = create<Estado>((set) => ({
  usuario: null,
  listo: false,
  setUsuario: (usuario) => set({ usuario, listo: true }),
}));
