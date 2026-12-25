# Cómo poner el icono y publicar Mi Biblia

## 1. El icono (ya está puesto)
En esta carpeta ya están generados:
- Iconos de Android (clásico, redondo y adaptable) en `android/app/src/main/res/mipmap-*`
- Color de fondo del icono adaptable: `#AED8C5` (el verde menta de tu imagen)
- Pantalla de carga con el libro sobre el fondo menta (`drawable*/splash.png`)
- Icono de la web de la app: `www/icon.png`

Para ver el icono: sube TODO el contenido de esta carpeta a tu repositorio de GitHub (reemplaza lo anterior),
ve a Actions > "Construir APK" > Run workflow, descarga `MiBiblia-APK` e instala el `app-debug.apk`.

## 2. Probar en tu telefono
Instala el APK (permite "instalar apps desconocidas"). Prueba todo antes de publicar.

## 3. Crear tu llave de firma (una sola vez; guárdala muy bien)
Necesitas Java instalado (keytool). En una terminal:

    keytool -genkeypair -v -keystore mibiblia.keystore -alias mibiblia -keyalg RSA -keysize 2048 -validity 10000

Te pedira una contraseña y tus datos. Anota la contraseña y el alias ("mibiblia").
Convierte la llave a texto para GitHub:
- Windows (PowerShell): `[Convert]::ToBase64String([IO.File]::ReadAllBytes("mibiblia.keystore")) | Set-Clipboard`
- Linux / Mac: `base64 -w0 mibiblia.keystore`

En GitHub: Settings > Secrets and variables > Actions > New repository secret. Crea 4:
- `KEYSTORE_BASE64` = el texto largo de arriba
- `KEYSTORE_PASSWORD` = la contraseña
- `KEY_ALIAS` = mibiblia
- `KEY_PASSWORD` = la misma contraseña (si no pusiste otra)

## 4. Generar el paquete para Google Play
Actions > "Construir version firmada (Google Play)" > Run workflow.
Al terminar descarga `MiBiblia-Release`: dentro esta `app-release.aab` (para Google Play) y `app-release.apk` (para compartir).
El numero de version sube solo en cada ejecucion (hace falta en cada actualizacion).

## 5. Google Play Console
1. Cuenta de desarrollador en https://play.google.com/console (pago unico de 25 USD; verifican tu identidad).
2. Crear aplicacion: nombre "Mi Biblia", idioma Español, tipo "Aplicacion", gratuita.
3. Subir el `.aab` en una prueba (interna o cerrada) y mantener activada la "Firma de apps de Play" (viene activada).
4. Ficha de la tienda:
   - Descripcion breve (hasta 80 caracteres) y descripcion completa
   - Icono 512x512: `icono-playstore-512.png`
   - Grafico de funciones 1024x500: `grafico-destacado-1024x500.png`
   - Capturas de pantalla del telefono (minimo 2) y, si puedes, de tablet
   - Categoria: Libros y obras de consulta
   - URL de la politica de privacidad (borrador en `politica-de-privacidad.md`; publicala en una pagina web, por ejemplo GitHub Pages o Google Sites)
5. Contenido de la app: seguridad de los datos (no recopila datos), clasificacion de contenido, publico objetivo, sin anuncios.
6. Las cuentas personales nuevas deben hacer una prueba cerrada con al menos 12 testers durante 14 dias seguidos antes de pasar a produccion (revisa el requisito actual en la consola). Luego solicitas "Produccion" y Google revisa la app (suele tardar de 1 a 7 dias).

## 6. Muy importante antes de publicar
- El identificador `com.mibiblia.app` no se puede cambiar despues de publicar.
- Derechos de autor: versiones como RVR1960, NVI, NTV, LBLA, NBLA, DHH o TLA tienen copyright. La app no las incluye, pero el catalogo permite descargarlas. Para una publicacion publica es mas seguro ofrecer solo versiones de dominio publico o con licencia abierta (por ejemplo Reina-Valera 1909, Version Biblia Libre, Biblia en Espanol Sencillo, Palabra de Dios para ti, KJV, WEB) o pedir permiso a las editoriales. Google puede retirar apps por infracciones.
- Guarda copia de `mibiblia.keystore` y de las contraseñas en un lugar seguro.

## 7. Sin Google Play
- Compartir el APK directamente (WhatsApp, Drive, correo) o subirlo a "Releases" de tu repositorio de GitHub.
- Otras tiendas: Samsung Galaxy Store, Amazon Appstore, F-Droid (para apps de codigo abierto).
- iPhone: hace falta una Mac y una cuenta de Apple Developer (99 USD al año).

## Si el icono no cambia en el cajón de aplicaciones
Android guarda en caché el icono de la app. Desinstala la versión anterior de Mi Biblia, instala el APK nuevo y,
si tu lanzador sigue mostrando el icono viejo, reinicia el teléfono. Esta versión añade además el icono
monocromático para los "iconos temáticos" de Android 13 o superior, y el número de versión sube en cada
compilación, lo que ayuda a que el sistema refresque el icono.

## Carpeta fuentes/
Contiene el código fuente de la app (p1.js a p4.js, src.html) y `build.py` para volver a generar `www/index.html`
(ejecuta antes `sh setup.sh`; requiere Node y Python). Sirve si quieres hacer más cambios.
