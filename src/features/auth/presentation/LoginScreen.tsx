import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { casos } from '@/shared/di/contenedor';
import { AppError } from '@/shared/domain/AppError';
import { Aviso, Boton, Campo } from '@/shared/presentation/components/Base';
import { tema } from '@/shared/presentation/tema';
import { useSesion } from './sesionStore';
import { Portada } from './Portada';

export function LoginScreen() {
  const setUsuario = useSesion((s) => s.setUsuario);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  const entrar = async () => {
    setError(null);
    setCargando(true);
    try {
      const u = await casos.iniciarSesion.ejecutar(email, password);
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
        <Portada titulo="Pregunta antes de comprar" texto="Chatea en tiempo real con el vendedor de cada producto." />
        <View style={{ padding: 24, gap: 18 }}>
          <Campo etiqueta="Correo" icono="mail-outline" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="tu@correo.com" />
          <Campo etiqueta="Contraseña" icono="lock-closed-outline" value={password} onChangeText={setPassword} clave onSubmitEditing={entrar} placeholder="••••••••" />
          {error ? <Aviso tipo="error" texto={error} /> : null}
          <Boton titulo="Ingresar" icono="log-in-outline" onPress={entrar} cargando={cargando} deshabilitado={!email || !password} />
          <Pressable onPress={() => router.push('/registro')} style={{ paddingVertical: 8 }}>
            <Text style={{ textAlign: 'center', color: tema.color.gris, fontSize: 15 }}>
              ¿No tienes cuenta? <Text style={{ color: tema.color.primario, fontWeight: '800' }}>Crear cuenta</Text>
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
