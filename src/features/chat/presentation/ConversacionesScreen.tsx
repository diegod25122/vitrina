import { useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';
import { router } from 'expo-router';
import { Avatar, Aviso, Boton, Cargando, Vacio } from '@/shared/presentation/components/Base';
import { Encabezado } from '@/shared/presentation/components/Encabezado';
import { horaCorta, tema } from '@/shared/presentation/tema';
import { useSesion } from '@/features/auth/presentation/sesionStore';
import { useConversaciones } from './useConversaciones';

/** Bandeja de chats: el vendedor ve a sus clientes; el cliente, a los vendedores */
export function ConversacionesScreen() {
  const usuario = useSesion((s) => s.usuario);
  const esVendedor = usuario?.rol === 'vendedor';
  const { conversaciones, cargando, error, recargar } = useConversaciones(usuario?.id);
  const [refrescando, setRefrescando] = useState(false);

  return (
    <View style={{ flex: 1, backgroundColor: tema.color.fondo }}>
      <Encabezado titulo={esVendedor ? 'Consultas' : 'Mis chats'} subtitulo={esVendedor ? 'Responde a tus clientes en vivo' : 'Tus preguntas a vendedores'} />
      <FlatList
        data={conversaciones}
        keyExtractor={(c) => c.id}
        contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 40 }}
        refreshControl={
          <RefreshControl
            refreshing={refrescando}
            onRefresh={async () => {
              setRefrescando(true);
              await recargar();
              setRefrescando(false);
            }}
          />
        }
        ListHeaderComponent={error ? <Aviso tipo="error" texto={error} /> : null}
        ListEmptyComponent={
          cargando ? (
            <Cargando />
          ) : esVendedor ? (
            <Vacio emoji="💬" titulo="Aún no tienes consultas" texto="Cuando un cliente pregunte por tus productos, aparecerá aquí al instante." />
          ) : (
            <Vacio
              emoji="🛒"
              titulo="Todavía no preguntas nada"
              texto="Abre un producto y toca “Preguntar al vendedor”."
              accion={<Boton titulo="Ver catálogo" variante="secundario" onPress={() => router.push('/catalogo')} />}
            />
          )
        }
        renderItem={({ item, index }) => {
          const otro = esVendedor ? item.clienteNombre : item.vendedorNombre;
          return (
            <Animated.View entering={FadeInDown.delay(Math.min(index, 8) * 40).duration(260)} layout={LinearTransition.duration(250)}>
              <Pressable onPress={() => router.push({ pathname: '/chat/[id]', params: { id: item.id } })} style={({ pressed }) => [s.fila, tema.sombra, { opacity: pressed ? 0.85 : 1 }]}>
                <View>
                  <Avatar nombre={otro} tamano={52} />
                  <View style={s.emoji}>
                    <Text style={{ fontSize: 16 }}>{item.productoEmoji}</Text>
                  </View>
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                    <Text style={s.nombre} numberOfLines={1}>
                      {otro}
                    </Text>
                    <Text style={s.hora}>{horaCorta(item.actualizadoEn)}</Text>
                  </View>
                  <Text style={s.producto} numberOfLines={1}>
                    {item.productoNombre}
                  </Text>
                  <Text style={s.ultimo} numberOfLines={1}>
                    {item.ultimoMensaje ?? 'Conversación nueva'}
                  </Text>
                </View>
              </Pressable>
            </Animated.View>
          );
        }}
      />
    </View>
  );
}

const s = StyleSheet.create({
  fila: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: tema.color.superficie, borderRadius: tema.radio.l, padding: 14 },
  emoji: { position: 'absolute', right: -6, bottom: -4, width: 26, height: 26, borderRadius: 13, backgroundColor: tema.color.superficie, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: tema.color.borde },
  nombre: { flex: 1, fontSize: 16, fontWeight: '800', color: tema.color.tinta },
  hora: { fontSize: 12, color: tema.color.gris },
  producto: { fontSize: 13, fontWeight: '700', color: tema.color.coral },
  ultimo: { fontSize: 14, color: tema.color.gris },
});
