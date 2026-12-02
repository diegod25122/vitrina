import { useEffect, useRef } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { Avatar, Aviso, Cargando, Vacio } from '@/shared/presentation/components/Base';
import { Encabezado } from '@/shared/presentation/components/Encabezado';
import { tema } from '@/shared/presentation/tema';
import { useSesion } from '@/features/auth/presentation/sesionStore';
import type { Mensaje } from '../domain/Chat';
import { useChat } from './useChat';
import { BurbujaMensaje } from './BurbujaMensaje';
import { Compositor } from './Compositor';

const SUGERENCIAS_CLIENTE = ['¿Está disponible?', '¿Hacen envíos?', '¿Tiene garantía?'];
const SUGERENCIAS_VENDEDOR = ['¡Sí, disponible!', 'Hacemos envíos 🚚', 'Tiene 6 meses de garantía'];

export function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const usuario = useSesion((s) => s.usuario);
  const { conversacion, mensajes, cargando, error, enviar } = useChat(id, usuario?.id);
  const lista = useRef<FlatList<Mensaje>>(null);
  const insets = useSafeAreaInsets();

  const esVendedor = usuario?.rol === 'vendedor';
  const otro = conversacion ? (esVendedor ? conversacion.clienteNombre : conversacion.vendedorNombre) : '';

  useEffect(() => {
    if (mensajes.length) setTimeout(() => lista.current?.scrollToEnd({ animated: true }), 80);
  }, [mensajes.length]);

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: tema.color.fondo }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <Encabezado
        titulo={otro || 'Chat'}
        subtitulo={esVendedor ? 'Cliente' : 'Vendedor'}
        atras
        derecha={otro ? <Avatar nombre={otro} tamano={40} /> : null}
      >
        {conversacion ? (
          <View style={s.producto}>
            <Text style={{ fontSize: 22 }}>{conversacion.productoEmoji}</Text>
            <Text style={s.productoTexto} numberOfLines={1}>
              Consulta sobre: {conversacion.productoNombre}
            </Text>
            <View style={s.vivo}>
              <View style={s.punto} />
              <Text style={s.vivoTexto}>En vivo</Text>
            </View>
          </View>
        ) : null}
      </Encabezado>

      {cargando ? (
        <Cargando />
      ) : (
        <FlatList
          ref={lista}
          data={mensajes}
          keyExtractor={(m) => m.id}
          contentContainerStyle={{ paddingVertical: 12, flexGrow: 1 }}
          onContentSizeChange={() => lista.current?.scrollToEnd({ animated: false })}
          ListEmptyComponent={
            <Vacio
              emoji="👋"
              titulo={esVendedor ? 'Saluda a tu cliente' : 'Haz tu primera pregunta'}
              texto="Los mensajes llegan al instante a la otra persona."
            />
          }
          renderItem={({ item, index }) => (
            <BurbujaMensaje mensaje={item} mio={item.autorId === usuario?.id} agrupado={index > 0 && mensajes[index - 1].autorId === item.autorId} />
          )}
        />
      )}
      {error ? (
        <View style={{ paddingHorizontal: 12, paddingBottom: 8 }}>
          <Aviso tipo="error" texto={error} />
        </View>
      ) : null}
      <View style={{ paddingBottom: insets.bottom + 8, backgroundColor: tema.color.superficie }}>
        <Compositor onEnviar={enviar} sugerencias={mensajes.length < 2 ? (esVendedor ? SUGERENCIAS_VENDEDOR : SUGERENCIAS_CLIENTE) : undefined} />
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  producto: { marginTop: 14, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: tema.radio.m, paddingHorizontal: 12, paddingVertical: 8 },
  productoTexto: { flex: 1, color: '#fff', fontWeight: '700' },
  vivo: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  punto: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#3EE6A0' },
  vivoTexto: { color: '#fff', fontSize: 12, fontWeight: '800' },
});
