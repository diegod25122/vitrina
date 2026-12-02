// Raíz: carga la sesión y separa los flujos por rol con Stack.Protected
import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { casos } from '@/shared/di/contenedor';
import { useSesion } from '@/features/auth/presentation/sesionStore';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const { usuario, listo, setUsuario } = useSesion();

  useEffect(() => {
    casos.obtenerSesion
      .ejecutar()
      .then(setUsuario)
      .catch(() => setUsuario(null));
  }, [setUsuario]);

  useEffect(() => {
    if (listo) SplashScreen.hideAsync().catch(() => {});
  }, [listo]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        <Stack.Screen name="index" />
        <Stack.Protected guard={!usuario}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
        <Stack.Protected guard={usuario?.rol === 'cliente'}>
          <Stack.Screen name="(cliente)" />
        </Stack.Protected>
        <Stack.Protected guard={usuario?.rol === 'vendedor'}>
          <Stack.Screen name="(vendedor)" />
        </Stack.Protected>
        <Stack.Protected guard={!!usuario}>
          <Stack.Screen name="chat/[id]" />
        </Stack.Protected>
      </Stack>
    </GestureHandlerRootView>
  );
}
