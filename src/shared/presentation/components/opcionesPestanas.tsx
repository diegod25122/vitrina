import { Ionicons } from '@expo/vector-icons';
import { tema } from '../tema';

export const opcionesPestanas = {
  headerShown: false,
  tabBarActiveTintColor: tema.color.primario,
  tabBarInactiveTintColor: tema.color.gris,
  tabBarLabelStyle: { fontSize: 12, fontWeight: '700' as const },
  tabBarStyle: { height: 66, paddingTop: 6, borderTopColor: tema.color.borde, backgroundColor: tema.color.superficie },
};

export const icono =
  (nombre: keyof typeof Ionicons.glyphMap) =>
  ({ color, size }: { color: string; size: number }) => <Ionicons name={nombre} size={size} color={color} />;
