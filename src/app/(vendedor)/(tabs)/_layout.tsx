import { Tabs } from 'expo-router';
import { icono, opcionesPestanas } from '@/shared/presentation/components/opcionesPestanas';

export default function PestanasVendedor() {
  return (
    <Tabs screenOptions={opcionesPestanas}>
      <Tabs.Screen name="bandeja" options={{ title: 'Consultas', tabBarIcon: icono('chatbubbles') }} />
      <Tabs.Screen name="mis-productos" options={{ title: 'Productos', tabBarIcon: icono('cube') }} />
      <Tabs.Screen name="cuenta-vendedor" options={{ title: 'Cuenta', tabBarIcon: icono('person-circle') }} />
    </Tabs>
  );
}
