import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { BACKEND, casos } from '@/shared/di/contenedor';
import { Avatar, Boton } from '@/shared/presentation/components/Base';
import { Encabezado } from '@/shared/presentation/components/Encabezado';
import { colorRol, tema } from '@/shared/presentation/tema';
import { NOMBRE_ROL } from '../domain/Usuario';
import { useSesion } from './sesionStore';

export function CuentaScreen() {
  const usuario = useSesion((s) => s.usuario);
  const setUsuario = useSesion((s) => s.setUsuario);
  const [saliendo, setSaliendo] = useState(false);
  if (!usuario) return null;

  const salir = async () => {
    setSaliendo(true);
    try {
      await casos.cerrarSesion.ejecutar();
    } finally {
      setUsuario(null);
      router.replace('/login');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: tema.color.fondo }}>
      <Encabezado titulo="Mi cuenta" subtitulo={NOMBRE_ROL[usuario.rol]} />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        <View style={[s.tarjeta, tema.sombra]}>
          <Avatar nombre={usuario.nombre} tamano={72} />
          <Text style={s.nombre}>{usuario.nombre}</Text>
          <Text style={s.email}>{usuario.email}</Text>
          <View style={[s.chip, { backgroundColor: colorRol[usuario.rol] }]}>
            <Text style={s.chipTexto}>{NOMBRE_ROL[usuario.rol]}</Text>
          </View>
        </View>
        <View style={[s.fila, tema.sombra]}>
          <Text style={s.filaEtiqueta}>Backend en uso</Text>
          <Text style={s.filaValor}>{BACKEND === 'appwrite' ? 'Appwrite Realtime' : 'Supabase Realtime'}</Text>
        </View>
        <Boton titulo="Cerrar sesión" variante="secundario" icono="log-out-outline" onPress={salir} cargando={saliendo} />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  tarjeta: { backgroundColor: tema.color.superficie, borderRadius: tema.radio.l, padding: 24, alignItems: 'center', gap: 6 },
  nombre: { fontSize: 22, fontWeight: '900', color: tema.color.tinta, marginTop: 8 },
  email: { fontSize: 15, color: tema.color.gris },
  chip: { marginTop: 8, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999 },
  chipTexto: { color: tema.color.blanco, fontWeight: '800' },
  fila: { backgroundColor: tema.color.superficie, borderRadius: tema.radio.m, padding: 16, flexDirection: 'row', justifyContent: 'space-between' },
  filaEtiqueta: { color: tema.color.gris, fontSize: 15 },
  filaValor: { color: tema.color.tinta, fontSize: 15, fontWeight: '800' },
});
