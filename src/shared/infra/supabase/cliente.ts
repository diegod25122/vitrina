// Cliente de Supabase (se crea solo si el backend elegido es Supabase)
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { AppState, Platform } from 'react-native';

// En el celular la sesión va cifrada en SecureStore; en web (que no tiene SecureStore) va en localStorage
const almacenSeguro =
  Platform.OS === 'web'
    ? {
        getItem: async (k: string) => (typeof localStorage === 'undefined' ? null : localStorage.getItem(k)),
        setItem: async (k: string, v: string) => {
          if (typeof localStorage !== 'undefined') localStorage.setItem(k, v);
        },
        removeItem: async (k: string) => {
          if (typeof localStorage !== 'undefined') localStorage.removeItem(k);
        },
      }
    : {
        getItem: (k: string) => SecureStore.getItemAsync(k),
        setItem: (k: string, v: string) => SecureStore.setItemAsync(k, v),
        removeItem: (k: string) => SecureStore.deleteItemAsync(k),
      };

let instancia: SupabaseClient | null = null;

export function supabase(): SupabaseClient {
  if (instancia) return instancia;
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const clave = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !clave) throw new Error('Faltan EXPO_PUBLIC_SUPABASE_URL o EXPO_PUBLIC_SUPABASE_ANON_KEY en el .env');
  instancia = createClient(url, clave, {
    auth: { storage: almacenSeguro, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
  });
  AppState.addEventListener('change', (e) => {
    if (e === 'active') instancia?.auth.startAutoRefresh();
    else instancia?.auth.stopAutoRefresh();
  });
  return instancia;
}