# Vitrina · Deber 6 — Chat vendedor ↔ cliente en tiempo real

App React Native (Expo SDK 57) con **dos roles** (vendedor y cliente), **chat en tiempo real** sobre un producto y **Clean Architecture**.
El backend es intercambiable: **Supabase Realtime** o **Appwrite Realtime**, y se cambia con **una sola línea** del `.env`.

Autor: Diego David Camacho Molina

---

## 1. Instalación

```powershell
npx create-expo-app@latest vitrina --template default@sdk-57
cd vitrina
```

Borra la carpeta `src` de la plantilla y copia encima todo el contenido de este zip.

```powershell
npx expo install @supabase/supabase-js expo-secure-store react-native-appwrite react-native-url-polyfill react-native-reanimated react-native-worklets react-native-gesture-handler react-native-safe-area-context @expo/vector-icons expo-splash-screen expo-status-bar
npm install zustand
npm install -D jest jest-expo @types/jest
```

En `package.json` agrega:

```json
"scripts": { "test": "jest" },
"jest": { "preset": "jest-expo", "moduleNameMapper": { "^@/(.*)$": "<rootDir>/src/$1" } }
```

Copia `.env.example` como `.env`, llénalo y ejecuta:

```powershell
npx expo start -c
npm test
```

---

## 2. Backend Supabase (primera versión)

1. Crea un proyecto en supabase.com.
2. **SQL Editor** → pega y ejecuta `supabase/esquema.sql` (tablas, trigger que crea el perfil con el rol, RLS y Realtime).
3. **Authentication → Sign In / Providers → Email** → desactiva **Confirm email** (para el deber).
4. En `.env`: `EXPO_PUBLIC_BACKEND=supabase`, URL y publishable/anon key.

---

## 3. Backend Appwrite (migración)

1. Crea un proyecto en cloud.appwrite.io. Copia el **Project ID** y el **Endpoint** (Settings).
2. **Overview → Add platform → Android**:
   - Para **Expo Go**: package name `host.exp.exponent`.
   - Para el **APK**: `com.diegocamacho.vitrina`.
3. **Auth → Settings**: deja activo **Email/Password**.
4. **Databases → Create database** con ID **`vitrina`**.
5. Crea 4 tablas **con estos IDs exactos** y estas columnas (todas `string` salvo que se indique):

| Tabla (ID) | Columnas |
|---|---|
| `perfiles` | `nombre` (100, req.), `rol` (20, req.), `email` (200) |
| `productos` | `vendedor_id` (36, req.), `vendedor_nombre` (100), `nombre` (120, req.), `descripcion` (1000, req.), `precio` (**float**, req.), `emoji` (16), `color` (9) |
| `conversaciones` | `producto_id` (36, req.), `producto_nombre` (120), `producto_emoji` (16), `cliente_id` (36, req.), `cliente_nombre` (100), `vendedor_id` (36, req.), `vendedor_nombre` (100), `ultimo_mensaje` (200), `actualizado_en` (**datetime**) |
| `mensajes` | `conversacion_id` (36, req.), `autor_id` (36, req.), `contenido` (1000, req.) |

6. En **cada tabla → Settings → Permissions** → **Add role → Users** con **Create** y **Read**. En `conversaciones` marca también **Update**.
7. En `.env`: `EXPO_PUBLIC_BACKEND=appwrite`, `EXPO_PUBLIC_APPWRITE_ENDPOINT`, `EXPO_PUBLIC_APPWRITE_PROJECT_ID`.
8. `npx expo start -c`. En el login aparece **"Conectado a Appwrite"**.

---

## 4. Arquitectura (Clean Architecture por funcionalidad)

```
src/
├── app/                          Expo Router: rutas delgadas, un grupo por rol
│   ├── (auth)/ login, registro
│   ├── (cliente)/ catálogo, mis-chats, cuenta, producto/[id]
│   ├── (vendedor)/ bandeja, mis-productos, cuenta, producto-nuevo
│   └── chat/[id]                 compartido por ambos roles
├── features/
│   ├── auth/       domain · application · infrastructure (Supabase + Appwrite) · presentation
│   ├── productos/  domain · application · infrastructure (Supabase + Appwrite) · presentation
│   └── chat/       domain · application · infrastructure (Supabase + Appwrite) · presentation
└── shared/
    ├── di/contenedor.ts          raíz de composición: elige el backend
    ├── infra/supabase · infra/appwrite   clientes de cada proveedor
    └── presentation/             tema y componentes de la marca
```

| Capa | Responsabilidad | Ejemplo |
|---|---|---|
| **domain** | Entidades, reglas puras e interfaces (puertos). No importa React Native ni ningún backend. | `Chat.ts` (`agregarMensaje`), `IChatRepository.ts` |
| **application** | Casos de uso: una acción del usuario cada uno, con sus validaciones. | `EnviarMensaje`, `PreguntarPorProducto` |
| **infrastructure** | Implementaciones concretas de las interfaces. | `SupabaseChatRepository`, `AppwriteChatRepository` |
| **presentation** | Pantallas, hooks y estado (Zustand). Solo usan casos de uso. | `ChatScreen`, `useChat`, `sesionStore` |

### Principios SOLID en el código

| Principio | Dónde |
|---|---|
| **S** Responsabilidad única | Cada caso de uso hace una cosa (`EnviarMensaje`, `PublicarProducto`); cada repositorio maneja un agregado; `useChat` solo maneja el estado del chat. |
| **O** Abierto/cerrado | Para Appwrite **se agregaron** clases nuevas (`Appwrite*Repository`) **sin modificar** casos de uso ni pantallas. |
| **L** Sustitución de Liskov | `SupabaseChatRepository` y `AppwriteChatRepository` cumplen `IChatRepository` y son intercambiables: la app funciona igual con cualquiera. |
| **I** Segregación de interfaces | Tres interfaces pequeñas (`IAuthRepository`, `IProductoRepository`, `IChatRepository`) en vez de una gigante. |
| **D** Inversión de dependencias | Los casos de uso reciben la **interfaz** por el constructor; `contenedor.ts` decide la implementación. |

---

## 5. La migración a Appwrite

**Archivos nuevos (no se modificó ninguno de dominio, casos de uso ni pantallas):**
- `src/shared/infra/appwrite/cliente.ts`: cliente, `TablesDB` y suscripción a Realtime.
- `src/features/auth/infrastructure/AppwriteAuthRepository.ts`
- `src/features/productos/infrastructure/AppwriteProductoRepository.ts`
- `src/features/chat/infrastructure/AppwriteChatRepository.ts`

**Único archivo modificado:** `src/shared/di/contenedor.ts`, donde se agregó la fábrica `appwrite`. Activarla es cambiar en `.env`:

```diff
- EXPO_PUBLIC_BACKEND=supabase
+ EXPO_PUBLIC_BACKEND=appwrite
```

**Fragmentos equivalentes:**

| Supabase | Appwrite |
|---|---|
| `supabase().auth.signUp(...)` + trigger que crea el perfil | `cuenta.create(...)` + `createEmailPasswordSession` + `tablas.createRow('perfiles')` |
| `.from('mensajes').insert(...).select().single()` | `tablas.createRow({ tableId: 'mensajes', rowId: ID.unique(), data })` |
| `.channel().on('postgres_changes', { event: 'INSERT', filter: 'conversacion_id=eq.X' })` | `suscribir('tablesdb.vitrina.tables.mensajes.rows', ...)` filtrando `.create` y `conversacion_id` |
| Trigger SQL que actualiza `ultimo_mensaje` | `tablas.updateRow('conversaciones', ...)` dentro de `enviarMensaje` |
| RLS (políticas por fila) | Permisos de tabla (Role: Users) |
