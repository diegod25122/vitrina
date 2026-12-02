import { Tabs } from 'expo-router';
import { icono, opcionesPestanas } from '@/shared/presentation/components/opcionesPestanas';

export default function PestanasCliente() {
  return (
    <Tabs screenOptions={opcionesPestanas}>
      <Tabs.Screen name="catalogo" options={{ title: 'Catálogo', tabBarIcon: icono('storefront') }} />
      <Tabs.Screen name="mis-chats" options={{ title: 'Mis chats', tabBarIcon: icono('chatbubbles') }} />
      <Tabs.Screen name="cuenta-cliente" options={{ title: 'Cuenta', tabBarIcon: icono('person-circle') }} />
    </Tabs>
  );
}
