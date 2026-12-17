# HELLS STARS

Sitio web estático de HELLS STARS, preparado para GitHub Pages y pantallas móviles, tablets y escritorio.

## Contenido del proyecto

- `index.html`: las tres secciones FUNCIONES, PARTIDAS y CONFIG.
- `css/styles.css`: diseño responsive, barra inferior flotante, controles y temas blanco/negro.
- `js/app.js`: navegación, selectores, switches visuales, preferencias locales, información disponible del dispositivo y verificación de licencia.
- `js/files-map.js`: asociaciones de recursos descargables.
- `js/config.js`: configuración pública de las URLs reales del backend de licencias y de la tienda.
- `assets/`: carpeta para el logotipo/banner y los archivos descargables.

## Nota importante sobre el logotipo original

El ZIP recibido no contiene una imagen de logotipo. La carpeta `assets/` solo incluye `README.txt`; tampoco hay `banner.jpg` ni otro recurso gráfico de marca. Por eso se conservó la identidad tipográfica ya presente en el HTML y el espacio preparado para `assets/banner.jpg`, pero no se inventó ni sustituyó el logotipo. Para mostrar el archivo original, colócalo en `assets/banner.jpg` (o indícame su archivo original para integrarlo con su proporción correcta).

## FUNCIONES

Incluye los selectores de tipo de dispositivo, versión del sistema, perfil de configuración y perfil de Aimbot. Son preferencias de interfaz guardadas en el navegador; no ejecutan acciones en iOS ni dentro de juegos.

## PARTIDAS

Las categorías Seguridad y privacidad, Partidas y Texturas tienen switches independientes. Se conserva el estilo de switch del proyecto original. Los interruptores son preferencias visuales locales y no implementan automatización, trampas ni evasión de sistemas antitrampas.

## CONFIG y licencias

La pantalla conserva el perfil, el estado, la clave protegida, mostrar/ocultar Key, copiar Key, fechas, tiempo restante y datos detectables del dispositivo.

La verificación solo puede activar una licencia cuando el backend real responde `valid: true`. En el ZIP original `licenseApiUrl` y `storeUrl` están vacíos; no se inventaron endpoints ni se simuló una licencia activa. Configura las URLs reales en `js/config.js`:

```js
window.HELLS_CONFIG = {
  licenseApiUrl: "https://TU-ENDPOINT-REAL",
  storeUrl: "https://TU-TIENDA-OFICIAL"
};
```

La petición de verificación conserva el contrato que ya utilizaba el proyecto: `POST` JSON `{ "key": "..." }`. El servidor debe devolver `valid`, y opcionalmente `activationDate`/`activatedAt`, `expiresAt` y `message`. Usa HTTPS y configura CORS para el dominio de GitHub Pages. Nunca pongas secretos en JavaScript público.

Los navegadores no siempre permiten conocer el modelo exacto del dispositivo o la versión exacta del sistema. Cuando el dato no se puede detectar, se muestra como no disponible.

## Publicar mediante GitHub Pages

1. Descomprime el ZIP.
2. Abre la carpeta `hells-stars`.
3. Sube **el contenido** de esa carpeta a la raíz del repositorio: `index.html`, `css/`, `js/` y `assets/`.
4. En GitHub abre **Settings → Pages**.
5. En **Build and deployment**, selecciona **Deploy from a branch**.
6. Selecciona la rama `main` y la carpeta `/ (root)`.
7. Pulsa **Save** y espera a que GitHub Pages termine la publicación.

## Añadir archivos a HELLS_FILES y gestionar descargas

1. Sube el archivo real a una subcarpeta de `assets/`, por ejemplo `assets/guias/guia-iphone.pdf`.
2. Abre `js/files-map.js`.
3. Añade el nombre y la ruta relativa a `assets/` en la clave correspondiente:

```js
"select:device:iphone": [
  { name: "guia-iphone.pdf", path: "guias/guia-iphone.pdf", size: "2 MB" }
]
```

Para recursos asociados a switches usa `toggle:<identificador>`, por ejemplo:

```js
"toggle:texture-santino": [
  { name: "santino.zip", path: "texturas/santino.zip", size: "12 MB" }
]
```

La ruta debe corresponder a un archivo que realmente exista dentro de `assets/`. No añadas entradas para archivos que todavía no hayas subido. Si la lista está vacía, la página muestra “Contenido próximamente disponible”.

## Comprobaciones y límites de esta entrega

- Se conserva la estructura y los archivos de configuración originales.
- Se mantienen las claves y el sistema de resolución de rutas de `HELLS_FILES`.
- No se han añadido archivos descargables ficticios.
- No se han inventado endpoints ni licencias.
- Las preferencias y switches son locales al navegador.
- La foto de perfil se elige desde el dispositivo y se muestra localmente durante la sesión; no se envía al backend.
