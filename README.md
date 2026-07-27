# ByC Refacciones — tu página web

Esta carpeta **es** tu web. No hay que instalar nada, ni programas, ni cuentas.
Se abre con doble clic y se sube a internet arrastrando la carpeta.

---

## ⚠️ Una cosa urgente antes de publicar

**El número de WhatsApp es falso a propósito.**
Está puesto `011 0000-0000` / `5490000000000` como marcador de posición.
**La web no puede publicarse así**: los botones de WhatsApp y el formulario no
van a llegar a ningún lado. Cambialo siguiendo la sección 5 de este documento.

Las 20 fotos ya son obras reales de ByC (cocinas, islas, mesadas, herrajes y
baños), recortadas de las capturas que pasaste. Si querés cambiar alguna,
mirá la sección 4.

---

## 1. Ver la web en tu computadora

Hacé **doble clic en `index.html`**. Se abre en el navegador y funciona igual que
funcionará en internet.

> Si algún día ves la web "vieja" después de hacer un cambio, apretá **Ctrl + F5**
> (en Mac: Cmd + Shift + R). Eso obliga al navegador a leer los archivos nuevos.

---

## 2. Subirla a internet (Hostinger)

1. Entrá a **hpanel.hostinger.com** con tu usuario.
2. Andá a **Archivos → Administrador de archivos**.
3. Abrí la carpeta **`public_html`**.
4. Si adentro hay archivos viejos de una web anterior, borralos.
5. Arrastrá **todo lo que está adentro de esta carpeta** (no la carpeta en sí):
   - `index.html`
   - `styles.css`
   - `main.js`
   - `.htaccess`  ← **importante, no te lo olvides**
   - la carpeta `lib`
   - la carpeta `assets`
6. Esperá a que termine de subir. Listo: entrá a tu dominio y ahí está.

No hace falta subir `README.md`, `tools/` ni `.gitignore`: son para vos, no para
los visitantes. Tampoco molestan si los subís.

### El archivo `.htaccess`

Empieza con un punto, así que a veces el Administrador de archivos lo esconde.
Si no lo ves, buscá el botón **"Mostrar archivos ocultos"** (o "Show hidden files").
Ese archivo es el que hace que, cuando actualices la web, la gente vea los cambios
enseguida en vez de la versión vieja. **Subilo sí o sí.**

---

## 3. Cambiar textos, teléfono y datos

Todo lo editable está en **un solo archivo**: `lib/manifest.js`

1. Clic derecho sobre `lib/manifest.js` → **Abrir con → Bloc de notas**.
2. Cambiá **solamente lo que está entre comillas** `"así"`.
3. Guardá (Ctrl + S).
4. Volvé a subir ese archivo a Hostinger.

Ahí adentro están, ordenados y con comentarios:

| Sección del archivo | Qué controla |
|---|---|
| `brand` | Nombre, dirección, teléfono, WhatsApp, horarios, zona de trabajo, calificación de Google |
| `servicios` | Los 6 servicios (título, subtítulo y descripción) |
| `proceso` | Los 4 pasos de trabajo |
| `resenas` | Los textos de las reseñas de clientes |
| `faq` | **Las respuestas del asistente de chat** |

**Reglas para no romper nada:**
- No borres las comillas `" "`, ni las comas `,`, ni las llaves `{ }`.
- Si un texto lleva comillas por dentro, usá comillas simples: `'así'`.
- Guardá siempre con el Bloc de notas, no con Word.

> Ojo: los textos que se ven en pantalla están escritos también dentro de
> `index.html`. Eso es a propósito, para que la web se lea aunque falle algo.
> Si cambiás un servicio en `manifest.js` y querés que se vea, cambialo también
> en `index.html` (buscá el texto con Ctrl + B).

---

## 4. Las fotos

Las 20 fotos de la web son **obras reales tuyas**. Salieron de las capturas de
pantalla que pasaste: se les recortó la barra del celular y la tira de miniaturas
para que quede solo la foto.

### Qué foto está en cada lugar

| Archivo | Dónde se ve | Qué muestra hoy |
|---|---|---|
| `hero-cocina.jpg` | Portada, pantalla completa | Cocina blanca con estantería de roble |
| `nosotros-01.jpg` | Collage "Nosotros" | Isla de porcelánico símil mármol |
| `nosotros-02.jpg` | Collage "Nosotros" | Columna especiero + campana |
| `nosotros-03.jpg` | Collage "Nosotros" | Columna despensero extraíble |
| `obra-01.jpg` … `obra-13.jpg` | Galería | Cocinas, islas, mesadas y herrajes |
| `obra-14.jpg` … `obra-16.jpg` | Galería | Baños terminados |

### Cómo cambiar una foto

**Guardá la foto nueva con exactamente el mismo nombre de archivo** dentro de
`assets/img/` y listo: no hay que tocar nada de código.

Ejemplo: para cambiar la portada, guardá tu foto como `hero-cocina.jpg` en
`assets/img/`, subí la carpeta `assets` a Hostinger y apretá Ctrl + F5.

### El rótulo de cada foto

El texto que aparece abajo de cada foto ("Isla de cuarzo · Entrega") está en
`index.html`. Abrilo con el Bloc de notas, buscá `figcaption` y cambiá el que
corresponda. Si cambiás la foto por otra distinta, acordate de cambiar también
el rótulo y el texto `alt=` de esa línea (el `alt` es lo que lee Google).

### Consejos para las próximas fotos

- Mandámelas **directo desde la galería**, no como captura de pantalla: se ven
  bastante mejor y no hay que recortarles nada.
- Con luz de día, sin flash, desde la puerta del ambiente.
- Si tenés fotos del **antes** de alguna obra, son oro: poder mostrar antes y
  después del mismo lugar es lo que más convence en este rubro. Avisame y armo
  la galería con ese formato.
- Que sean `.jpg`. Si tu celular guarda en HEIC, convertilas antes.

---

## 5. Cambiar el número de WhatsApp (obligatorio)

Ahora está puesto un número **inválido a propósito**: `011 0000-0000`.

El número aparece en **dos lugares**. Hay que cambiarlo en los dos:

**1. En `lib/manifest.js`**, en la parte `brand`:
   - `telefono` → como se muestra en pantalla: `"011 15-5829-5229"`
   - `telefonoLink` → para el botón de llamar: `"+5491158295229"`
   - `whatsapp` → solo números: `"5491158295229"`

**2. En `index.html`**, con **Reemplazar** (Ctrl + H), dos pasadas:
   - Buscar `5490000000000` → reemplazar por `5491158295229` → *Reemplazar todo*
   - Buscar `011 0000-0000` → reemplazar por `011 15-5829-5229` → *Reemplazar todo*

**Cómo se arma el número largo:** `54` (país) + `9` (celular) + característica sin
el `15` + número, todo junto y sin espacios ni guiones.

Ejemplo: el celular **11 5829-5229** queda `5491158295229`.

Cuando termines, probá los tres lugares: el botón verde flotante, el link del pie
de página y el botón "Enviar por WhatsApp" del formulario.

---

## 6. El asistente de chat (el botón de abajo a la derecha)

La web trae un asistente que responde las dudas típicas de tus clientes:
plazos, materiales, zonas, cómo es la obra, cómo se paga, garantía y demás.

**Funciona solo, desde el primer día, sin configurar nada y sin costo.** No usa
internet ni servicios de terceros: las respuestas están escritas en
`lib/manifest.js`, en la sección `faq`.

### Cambiar o agregar respuestas

Abrí `lib/manifest.js` y buscá `faq`. Cada respuesta tiene este formato:

```js
{
  destacada: true,
  claves: ["cuanto tarda", "plazo", "demora"],
  pregunta: "¿Cuánto tarda la obra?",
  respuesta: "Depende del alcance..."
}
```

- **`claves`**: las palabras que, si el visitante las escribe, disparan esta
  respuesta. Poné varias formas de decir lo mismo, sin acentos y en minúscula.
- **`pregunta`**: el título que se ve en los botones de sugerencia.
- **`respuesta`**: lo que contesta el bot.
- **`destacada: true`**: mostrala como botón al abrir el chat (poné 4 nomás).

Para agregar una nueva, copiá un bloque entero desde `{` hasta `},` y pegalo
debajo, cambiando el contenido.

### (Opcional) Conectarlo con inteligencia artificial de Google

Si querés que además responda preguntas que no están escritas, se puede conectar
con **Gemini** (la IA de Google). No es necesario: el asistente ya funciona bien
sin esto.

**Antes de empezar, entendé el riesgo:** una web como esta no puede guardar
secretos. Si ponés tu clave de Gemini directamente en la web, cualquier visitante
la puede ver apretando F12 y usarla a tu costa. Hay casos documentados de facturas
de miles de dólares por claves filtradas. Por eso la forma correcta es la Opción A.

#### Opción A — Con proxy (recomendada, gratis, ~10 minutos)

La clave queda guardada en un servidor de Cloudflare y nunca llega al navegador
del visitante.

1. Abrí `tools/cloudflare-worker.js`. Adentro está el paso a paso completo.
2. Resumen: creás una cuenta gratis en Cloudflare, pegás ese archivo en un
   "Worker", guardás tu clave de Gemini como *Secret* y copiás la URL que te dan.
3. Copiá `lib/ai-config.example.js` y renombrá la copia como `lib/ai-config.js`.
4. Adentro, pegá la URL del Worker en `proxyUrl`.
5. Subí `lib/ai-config.js` a Hostinger.

#### Opción B — Clave directa (solo para probar, insegura)

1. Copiá `lib/ai-config.example.js` como `lib/ai-config.js`.
2. Borrá la línea de `proxyUrl` y descomentá `apiKey`, poniendo tu clave.
3. Entrá a Google Cloud Console y **restringí la clave**: que sirva solo para
   "Generative Language API" y solo desde tu dominio.

#### Si la IA falla, no pasa nada

El asistente está hecho para que, si Gemini no responde (sin crédito, sin
internet, cuota agotada, lo que sea), conteste igual con sus respuestas propias.
El visitante nunca ve un error. Podés probarlo sin miedo.

#### Sobre la clave que ya tenías

La clave que se probó durante el desarrollo **funciona pero no tiene crédito**:
Google devuelve *"prepayment credits depleted"*. Hay que entrar a
[ai.studio/projects](https://ai.studio/projects) y revisar la facturación del
proyecto, o generar una clave nueva en el plan gratuito desde
[aistudio.google.com/apikey](https://aistudio.google.com/apikey).

**Además, esa clave hay que darla de baja**: se compartió por chat, así que
conviene borrarla y crear una nueva.

---

## 7. Si algo no se actualiza

Pasa siempre y casi nunca es un error real. Probá en este orden:

1. Apretá **Ctrl + F5** en la web.
2. Abrila en una ventana de incógnito.
3. Si sigue igual: abrí `index.html` con el Bloc de notas y buscá `?v=20260727`.
   Cambiá esa fecha por la de hoy (`?v=20260810`, por ejemplo) **en todas las
   líneas donde aparece**. Guardá, subí el archivo y recargá.

Ese numerito le avisa al navegador "hay una versión nueva, bajala".

---

## 8. Qué hay en cada archivo

```
byc-refacciones/
├─ index.html      ← la página (textos y estructura)
├─ styles.css      ← colores, tipografías y diseño
├─ main.js         ← animaciones, formulario y asistente
├─ .htaccess       ← config del servidor (no se toca, pero se sube)
├─ .gitignore      ← qué NO se sube a GitHub
├─ README.md       ← este instructivo
├─ lib/
│  ├─ manifest.js            ← ⭐ TUS DATOS Y LAS RESPUESTAS DEL CHAT
│  ├─ ai-config.example.js   ← plantilla para activar la IA
│  ├─ ai-config.js           ← (lo creás vos; nunca se sube a GitHub)
│  ├─ gsap.min.js            ← librería de animaciones (no tocar)
│  └─ ScrollTrigger.min.js   ← librería de animaciones (no tocar)
├─ tools/
│  └─ cloudflare-worker.js   ← proxy para la IA (no va al hosting)
└─ assets/
   ├─ img/         ← ⭐ TUS FOTOS DE OBRAS
   └─ photos/source/ ← carpeta libre para guardar tus originales
```

---

## 9. Subir el proyecto a GitHub

La carpeta ya es un repositorio de Git con el primer commit hecho.

1. Entrá a [github.com/new](https://github.com/new) y creá un repositorio
   **vacío** (sin README, sin .gitignore, sin licencia).
2. Copiá la URL que te da, del estilo
   `https://github.com/tu-usuario/byc-refacciones.git`.
3. Abrí una terminal en esta carpeta y ejecutá:

```bash
git remote add origin https://github.com/TU-USUARIO/byc-refacciones.git
git branch -M main
git push -u origin main
```

**El `.gitignore` ya evita que se suba `lib/ai-config.js`**, que es el único
archivo que podría contener tu clave de Gemini. No lo saques de ahí.

### Publicar gratis con GitHub Pages (opcional)

En el repositorio: **Settings → Pages → Source: Deploy from a branch →
Branch: `main` / `root` → Save**. En un par de minutos la web queda online en
`https://tu-usuario.github.io/byc-refacciones/`.

Ojo: en GitHub Pages el archivo `.htaccess` no hace nada (es de Apache). Si
actualizás algo y no lo ves, subí el `?v=` como explica la sección 7.

---

## 10. Cómo funciona el formulario

Cuando alguien completa el formulario de presupuesto y toca **"Enviar por WhatsApp"**,
se le abre WhatsApp con el mensaje ya escrito: nombre, teléfono, tipo de reforma,
superficie y comentario. Vos recibís todo junto y ordenado en tu celular.

No hace falta contratar ningún servicio de correo ni base de datos: el mensaje va
directo a tu WhatsApp. (Cuando corrijas el número, claro.)

---

## 11. Sobre Google

La web ya trae adentro los datos que Google necesita para entender el negocio
(nombre, dirección, teléfono, rubro, horarios y la calificación de 4,1 con 38 reseñas).

Para que empiece a aparecer en búsquedas:

1. Entrá a **search.google.com/search-console**, agregá tu dominio y seguí los pasos
   de verificación.
2. En tu ficha de **Google Maps / Perfil de Empresa**, cargá el sitio web
   (así se refuerzan mutuamente).
3. Pedile a cada cliente que termina una obra que deje una reseña. Es lo que más
   mueve la aguja en este rubro.

---

*Cualquier duda con un cambio, mejor preguntá antes de tocar. Es más fácil evitar
un error que arreglarlo.*
