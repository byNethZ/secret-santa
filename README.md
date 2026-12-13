# Amigo Secreto — Lista de deseos 🎁

Sitio pequeño para guardar tu lista de deseos y ver la de los demás. Sitio
estático (HTML/CSS/JS, sin frameworks) desplegado en **Netlify**, con los
datos en **Cloud Firestore**.

## Cómo funciona

- Cualquiera puede **ver** todas las listas (`index.html`).
- Para **crear** tu lista (`create.html`) pones tu nombre y un **código de
  acceso** (PIN de 4 a 10 dígitos).
- Para **editar** tu lista (`edit.html`) buscas tu nombre y debes volver a
  escribir el mismo código de acceso.

El código de acceso no es un sistema de login real, pero tampoco es solo
decorativo: se guarda únicamente como un hash `bcrypt`, en una colección de
Firestore totalmente inaccesible desde el navegador, y solo se verifica en el
servidor (una Netlify Function), nunca en el cliente. Nadie puede leer ni
falsificar el código de otra persona con las herramientas del navegador.

**Limitación conocida**: no hay límite de intentos (rate limiting) contra
adivinar el PIN por fuerza bruta. Para un sitio pequeño entre amigos/familia
es un riesgo aceptable; si lo vas a abrir a mucha gente, conviene añadir
protección adicional (por ejemplo con Firebase App Check o un límite de
intentos en las Functions).

## Estructura del proyecto

```
public/                  → sitio estático (lo publica Netlify)
  index.html             → ver todas las listas
  create.html            → crear tu lista
  edit.html               → buscar y editar tu lista
  css/style.css
  js/firebase-config.js  → config pública de Firebase (debes completarla)
  js/firebase-init.js    → inicializa el SDK de cliente de Firebase
  js/app.js              → carga y muestra las listas (index.html)
  js/create.js
  js/edit.js
  js/items-form.js       → lógica compartida para agregar/quitar deseos

netlify/functions/
  create-wishlist.js     → crea una lista (hashea el PIN con bcrypt)
  update-wishlist.js     → edita una lista (verifica el PIN con bcrypt)
  _firebase.js           → inicializa Firebase Admin SDK
  _validate.js           → validación compartida de nombre/PIN/deseos

firestore.rules          → reglas de seguridad de Firestore
firebase.json            → referencia las reglas para `firebase deploy`
netlify.toml              → configuración de build/funciones de Netlify
environment-variables.md → qué variables de entorno hay que configurar
```

## 1. Crear el proyecto de Firebase

1. Ve a [Firebase console](https://console.firebase.google.com/) y crea un
   proyecto nuevo (o usa uno existente).
2. Entra a **Firestore Database** → **Crear base de datos** → modo
   **producción** (ya trae las reglas restrictivas por defecto; las
   sobrescribiremos con las de este repo).
3. Entra a **Configuración del proyecto** → **Tus apps** → agrega una app
   **web** (ícono `</>`). Copia el objeto `firebaseConfig` que te muestra.
4. Pega esos valores en `public/js/firebase-config.js` (son públicos, no son
   secretos; la seguridad real la dan las reglas de Firestore y las
   Functions).

## 2. Publicar las reglas de Firestore

Con el [Firebase CLI](https://firebase.google.com/docs/cli) instalado:

```bash
npm install -g firebase-tools
firebase login
firebase use --add            # selecciona tu proyecto
firebase deploy --only firestore:rules
```

También puedes pegar el contenido de `firestore.rules` manualmente en
**Firestore Database → Reglas** dentro de la consola de Firebase.

## 3. Generar credenciales para las Netlify Functions

Las Functions escriben en Firestore con el **Admin SDK**, que necesita una
clave de cuenta de servicio (nunca se expone al navegador):

1. En Firebase console: **Configuración del proyecto** → **Cuentas de
   servicio** → **Generar nueva clave privada**. Descarga el JSON.
2. **No lo subas al repositorio.** Guárdalo solo como variable de entorno:
   ver `environment-variables.md` para el nombre exacto
   (`FIREBASE_SERVICE_ACCOUNT`) y cómo configurarlo, tanto local (`.env`,
   ya ignorado por git) como en Netlify.

## 4. Desplegar en Netlify

1. Sube este repositorio a GitHub/GitLab/Bitbucket (o usa `netlify deploy`
   directamente con el [Netlify CLI](https://docs.netlify.com/cli/get-started/)).
2. En Netlify: **Add new site** → **Import an existing project** → conecta el
   repositorio. `netlify.toml` ya define `publish = "public"` y
   `functions = "netlify/functions"`, así que no hace falta configurar nada
   más en el panel de build.
3. En **Site configuration → Environment variables**, agrega
   `FIREBASE_SERVICE_ACCOUNT` con el JSON completo de la cuenta de servicio
   (en una sola línea).
4. Despliega. Netlify instala `package.json` (`bcryptjs`, `firebase-admin`)
   automáticamente para las Functions.

> **Nota**: `netlify.toml` no fija `node_bundler = "esbuild"` a propósito.
> `firebase-admin` depende de `@google-cloud/firestore` → `farmhash-modern`,
> que carga un archivo `.wasm` en tiempo de ejecución; con esbuild ese archivo
> puede no llegar al paquete final. El bundler por defecto de Netlify sí lo
> incluye correctamente.

### Probar localmente

```bash
npm install
netlify link        # conecta esta carpeta con tu sitio de Netlify
netlify dev         # sirve public/ + netlify/functions en localhost
```

`netlify dev` lee las variables de entorno desde un archivo `.env` local (ya
ignorado por git) o desde las que tengas configuradas en el sitio de Netlify
vinculado.

## Modelo de datos en Firestore

- `wishlists/{id}`: `{ name, nameLower, items: [{ title, link, note }],
  createdAt, updatedAt }` — lectura pública, sin escritura directa desde el
  cliente.
- `wishlist_auth/{id}`: `{ pinHash }` — totalmente inaccesible desde el
  cliente (lectura y escritura denegadas); solo el Admin SDK (las Functions)
  puede acceder.
