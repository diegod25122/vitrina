import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { casos } from '@/shared/di/contenedor';
import { AppError } from '@/shared/domain/AppError';
import { Aviso, Boton, Campo } from '@/shared/presentation/components/Base';
import { colorRol, tema } from '@/shared/presentation/tema';
import type { Rol } from '../domain/Usuario';
import { useSesion } from './sesionStore';
import { Portada } from './Portada';

const ROLES: { rol: Rol; emoji: string; titulo: string; texto: string }[] = [
  { rol: 'cliente', emoji: '🛒', titulo: 'Cliente', texto: 'Explora productos y pregunta' },
  { rol: 'vendedor', emoji: '🧑‍💼', titulo: 'Vendedor', texto: 'Publica y responde en vivo' },
];

function TarjetaRol({ item, activo, onPress }: { item: (typeof ROLES)[number]; activo: boolean; onPress: () => void }) {
  const color = colorRol[item.rol];
  const estilo = useAnimatedStyle(() => ({
    borderColor: withTiming(activo ? color : tema.color.borde, { duration: 200 }),
    transform: [{ scale: withTiming(activo ? 1 : 0.97, { duration: 200 }) }],
  }));
  return (
    <Pressable onPress={onPress} style={{ flex: 1 }} accessibilityRole="radio" accessibilityState={{ selected: activo }}>
      <Animated.View style={[s.rol, estilo, activo && { backgroundColor: item.rol === 'vendedor' ? tema.color.coralSuave : tema.color.primarioSuave }]}>
        <Text style={{ fontSize: 30 }}>{item.emoji}</Text>
        <Text style={s.rolTitulo}>{item.titulo}</Text>
        <Text style={s.rolTexto}>{item.texto}</Text>
        {activo ? <Ionicons name="checkmark-circle" size={22} color={color} style={{ position: 'absolute', top: 10, right: 10 }} /> : null}
      </Animated.View>
    </Pressable>
  );
}

export function RegistroScreen() {
  const setUsuario = useSesion((s) => s.setUsuario);
  const [rol, setRol] = useState<Rol>('cliente');
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  const crear = async () => {
    setError(null);
    setCargando(true);
    try {
      const u = await casos.registrar.ejecutar({ nombre, email, password, rol });
      setUsuario(u);
      router.replace('/');
    } catch (e) {
      setError(AppError.desde(e).message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: tema.color.fondo }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled">
        <Portada titulo="Crea tu cuenta" texto="Elige cómo vas a usar Vitrina." />
        <View style={{ padding: 24, gap: 18 }}>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            {ROLES.map((r) => (
              <TarjetaRol key={r.rol} item={r} activo={rol === r.rol} onPress={() => setRol(r.rol)} />
            ))}
          </View>
          <Campo etiqueta="Nombre completo" icono="person-outline" value={nombre} onChangeText={setNombre} autoCapitalize="words" placeholder="Ana Pérez" />
          <Campo etiqueta="Correo" icono="mail-outline" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="tu@correo.com" />
          <Campo etiqueta="Contraseña" icono="lock-closed-outline" value={password} onChangeText={setPassword} clave placeholder="Mínimo 8 caracteres" />
          {error ? <Aviso tipo="error" texto={error} /> : null}
          <Boton titulo={`Crear cuenta de ${rol}`} variante={rol === 'vendedor' ? 'coral' : 'primario'} icono="sparkles-outline" onPress={crear} cargando={cargando} />
          <Pressable onPress={() => router.back()} style={{ paddingVertical: 8 }}>
            <Text style={{ textAlign: 'center', color: tema.color.gris, fontSize: 15 }}>
              ¿Ya tienes cuenta? <Text style={{ color: tema.color.primario, fontWeight: '800' }}>Ingresar</Text>
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  rol: { borderWidth: 2, borderRadius: tema.radio.l, padding: 16, gap: 4, backgroundColor: tema.color.superficie, minHeight: 130 },
  rolTitulo: { fontSize: 17, fontWeight: '900', color: tema.color.tinta, marginTop: 4 },
  rolTexto: { fontSize: 13, color: tema.color.gris },
});
