import { forwardRef, useState, type ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import Animated, { FadeIn, FadeInDown, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { colorDe, tema } from '../tema';

const c = tema.color;

/* ---------- Botón ---------- */
type PropsBoton = {
  titulo: string;
  onPress: () => void;
  variante?: 'primario' | 'coral' | 'secundario' | 'fantasma';
  icono?: keyof typeof Ionicons.glyphMap;
  cargando?: boolean;
  deshabilitado?: boolean;
};

export function Boton({ titulo, onPress, variante = 'primario', icono, cargando, deshabilitado }: PropsBoton) {
  const escala = useSharedValue(1);
  const estilo = useAnimatedStyle(() => ({ transform: [{ scale: escala.value }] }));
  const fondo = { primario: c.primario, coral: c.coral, secundario: c.primarioSuave, fantasma: 'transparent' }[variante];
  const texto = variante === 'secundario' || variante === 'fantasma' ? c.primario : c.blanco;
  const inactivo = deshabilitado || cargando;
  return (
    <Animated.View style={estilo}>
      <Pressable
        onPress={onPress}
        disabled={inactivo}
        onPressIn={() => (escala.value = withTiming(0.97, { duration: 90 }))}
        onPressOut={() => (escala.value = withTiming(1, { duration: 120 }))}
        style={[s.boton, { backgroundColor: fondo, opacity: deshabilitado && !cargando ? 0.45 : 1 }]}
        accessibilityRole="button"
      >
        {cargando ? <ActivityIndicator color={texto} /> : icono ? <Ionicons name={icono} size={20} color={texto} /> : null}
        <Text style={[s.botonTexto, { color: texto }]}>{titulo}</Text>
      </Pressable>
    </Animated.View>
  );
}

/* ---------- Campo ---------- */
type PropsCampo = TextInputProps & { etiqueta: string; error?: string | null; clave?: boolean; icono?: keyof typeof Ionicons.glyphMap };

export const Campo = forwardRef<TextInput, PropsCampo>(function Campo({ etiqueta, error, clave, icono, ...resto }, ref) {
  const [foco, setFoco] = useState(false);
  const [ver, setVer] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <Text style={s.etiqueta}>{etiqueta}</Text>
      <View style={[s.campo, { borderColor: error ? c.error : foco ? c.primario : c.borde }]}>
        {icono ? <Ionicons name={icono} size={18} color={foco ? c.primario : c.gris} /> : null}
        <TextInput
          {...resto}
          ref={ref}
          secureTextEntry={clave && !ver}
          placeholderTextColor="#A6A3C2"
          style={s.input}
          onFocus={(e) => {
            setFoco(true);
            resto.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFoco(false);
            resto.onBlur?.(e);
          }}
        />
        {clave ? (
          <Pressable onPress={() => setVer((v) => !v)} hitSlop={10} accessibilityLabel="Mostrar contraseña">
            <Ionicons name={ver ? 'eye-off' : 'eye'} size={20} color={c.gris} />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Animated.View entering={FadeIn.duration(200)}>
          <Text style={s.errorTexto}>{error}</Text>
        </Animated.View>
      ) : null}
    </View>
  );
});

/* ---------- Avatar ---------- */
export function Avatar({ nombre, tamano = 44 }: { nombre: string; tamano?: number }) {
  const iniciales = nombre
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('');
  return (
    <View style={{ width: tamano, height: tamano, borderRadius: tamano / 2, backgroundColor: colorDe(nombre), alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: c.blanco, fontWeight: '800', fontSize: tamano * 0.38 }}>{iniciales || '?'}</Text>
    </View>
  );
}

/* ---------- Aviso en línea (sin modales) ---------- */
export function Aviso({ tipo, texto }: { tipo: 'error' | 'exito' | 'info'; texto: string }) {
  const color = tipo === 'error' ? c.error : tipo === 'exito' ? c.exito : c.primario;
  const fondo = tipo === 'error' ? c.errorSuave : tipo === 'exito' ? '#E6F8F2' : c.primarioSuave;
  const icono = tipo === 'error' ? 'alert-circle' : tipo === 'exito' ? 'checkmark-circle' : 'information-circle';
  return (
    <Animated.View entering={FadeInDown.duration(250)} style={[s.aviso, { backgroundColor: fondo, borderColor: color }]}>
      <Ionicons name={icono} size={20} color={color} />
      <Text style={[s.avisoTexto, { color: c.tinta }]}>{texto}</Text>
    </Animated.View>
  );
}

/* ---------- Estados ---------- */
export function Vacio({ emoji, titulo, texto, accion }: { emoji: string; titulo: string; texto?: string; accion?: ReactNode }) {
  return (
    <Animated.View entering={FadeIn.duration(300)} style={s.vacio}>
      <View style={s.vacioEmoji}>
        <Text style={{ fontSize: 44 }}>{emoji}</Text>
      </View>
      <Text style={s.vacioTitulo}>{titulo}</Text>
      {texto ? <Text style={s.vacioTexto}>{texto}</Text> : null}
      {accion}
    </Animated.View>
  );
}

export function Cargando() {
  return (
    <View style={{ paddingVertical: 48, alignItems: 'center' }}>
      <ActivityIndicator size="large" color={c.primario} />
    </View>
  );
}

const s = StyleSheet.create({
  boton: { minHeight: 54, borderRadius: tema.radio.m, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 20 },
  botonTexto: { fontSize: 16, fontWeight: '800' },
  etiqueta: { fontSize: 14, fontWeight: '700', color: c.tinta },
  campo: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: c.superficie, borderWidth: 1.5, borderRadius: tema.radio.m, paddingHorizontal: 14, minHeight: 54 },
  input: { flex: 1, fontSize: 16, color: c.tinta, paddingVertical: 12 },
  errorTexto: { color: c.error, fontSize: 13, fontWeight: '600' },
  aviso: { flexDirection: 'row', gap: 10, alignItems: 'center', borderWidth: 1, borderRadius: tema.radio.m, padding: 12 },
  avisoTexto: { flex: 1, fontSize: 14, fontWeight: '600' },
  vacio: { alignItems: 'center', paddingVertical: 48, paddingHorizontal: 32, gap: 10 },
  vacioEmoji: { width: 96, height: 96, borderRadius: 48, backgroundColor: c.primarioSuave, alignItems: 'center', justifyContent: 'center' },
  vacioTitulo: { fontSize: 18, fontWeight: '800', color: c.tinta, textAlign: 'center' },
  vacioTexto: { fontSize: 15, color: c.gris, textAlign: 'center' },
});
