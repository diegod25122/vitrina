// Cliente de Appwrite (se crea solo si el backend elegido es Appwrite)
import 'react-native-url-polyfill/auto';
import { Account, Client, TablesDB } from 'react-native-appwrite';

type Appwrite = { client: Client; cuenta: Account; tablas: TablesDB; bd: string };

let instancia: Appwrite | null = null;

export function appwrite(): Appwrite {
  if (instancia) return instancia;
  const endpoint = process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT;
  const proyecto = process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID;
  const bd = process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID ?? 'vitrina';
  // En Expo Go el identificador es host.exp.exponent; en el APK, el package de app.json
  const plataforma = process.env.EXPO_PUBLIC_APPWRITE_PLATFORM ?? 'host.exp.exponent';
  if (!endpoint || !proyecto) throw new Error('Faltan EXPO_PUBLIC_APPWRITE_ENDPOINT o EXPO_PUBLIC_APPWRITE_PROJECT_ID en el .env');
  const client = new Client().setEndpoint(endpoint).setProject(proyecto).setPlatform(plataforma);
  instancia = { client, cuenta: new Account(client), tablas: new TablesDB(client), bd };
  return instancia;
}

/**
 * Suscripción a un canal de Appwrite Realtime. Soporta el SDK que expone
 * client.subscribe() y el más nuevo con la clase Realtime.
 */
export function suscribir(canal: string, alRecibir: (respuesta: { events: string[]; payload: any }) => void): () => void {
  const { client } = appwrite();
  const c = client as any;
  if (typeof c.subscribe === 'function') {
    const cancelar = c.subscribe(canal, alRecibir);
    return () => {
      try {
        cancelar();
      } catch {}
    };
  }
  const { Realtime } = require('react-native-appwrite');
  const realtime = new Realtime(client);
  let sub: any = null;
  let cerrado = false;
  Promise.resolve(realtime.subscribe(canal, alRecibir)).then((s: any) => {
    sub = s;
    if (cerrado) s?.close?.();
  });
  return () => {
    cerrado = true;
    sub?.close?.();
  };
}
