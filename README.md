# COMUNICANEA+

Portal digital regional independiente. Edición inicial: 135 titulares de Info Gran Chaco, Otro Chaco y Nuevo Chaco, con atribución y enlaces originales, no copia íntegra de textos de terceros.

## Cloudflare Pages
- Repositorio: paraempresasmarketingdigital-crypto/comunicanea-plus, rama main.
- Framework: None. Build command: npm run build. Output: public. Node 22 (NODE_VERSION=22). Directorio raíz vacío.
- La edición inicial funciona sin Apps Script. El panel editorial, la radio y comunidad requieren un backend nuevo. No conectar un /exec de otro diario.

## Apps Script (nuevo proyecto)
1. Copiar APPS_SCRIPT/Code.gs y RadioComunicaNeaPlus.gs en archivos separados. Configurar zona horaria Argentina/Buenos_Aires.
2. En propiedades del script: CNPLUS_ADMIN_EMAIL, CNPLUS_ADMIN_PASSWORD (12+ caracteres), CNPLUS_GITHUB_OWNER=paraempresasmarketingdigital-crypto, CNPLUS_GITHUB_REPO=comunicanea-plus, CNPLUS_GITHUB_BRANCH=main, CNPLUS_GITHUB_TOKEN (token limitado a este repo).
3. Ejecutar instalarComunicaNeaPlus una vez. Ejecutar cargarEdicionInicialComunicaNeaPlus para importar la edición de prueba. La función usa el seed público de este repositorio; si se privatiza, adaptar acceso.
4. Implementar como aplicación web: ejecutar como propietario, acceso de quien tenga el enlace (API autenticada por token para acciones privadas). Agregar GAS_WEBAPP_URL=/exec en variables de Pages y Secrets de GitHub. Agregar GAS_EXPORT_KEY en GitHub desde CNPLUS_EXPORT_KEY de Apps Script. Nunca pegar secretos en el código.
5. Ejecutar instalarRadioComunicaNeaPlus y cargar MP3 propios. La sintonía propia aún no se ha incorporado; la radio empezará directamente con el catálogo. Configurar streaming en Ajustes con URL de video/YouTube Live.
6. Ejecutar workflow Publicar noticias manualmente; sincronización de respaldo programada cada tres horas; el disparador RSS de Apps Script solicita publicación al importar novedades. Confirmar datos y permisos antes de difundir. Las integraciones Facebook e Instagram requieren sus propias credenciales y automatizadores; no están conectadas.

## Verificación
npm run build genera portada, artículos y sitemap en public. El logo vectorial es provisional. El registro público de lectores permanece desactivado hasta completar la política de privacidad y establecer registrationEnabled=true desde Ajustes.

## Actualización 1.1
La compilación y las pruebas son obligatorias antes de publicar un snapshot nuevo. Los perfiles, encuadres y videos se renderizan también en las noticias en vivo. No se reemplaza el backend instalado ni se alteran las credenciales o las redes sociales. La radio requiere audios propios y la transmisión una URL válida configurada en Redacción. Para comprobación local: `npm run build && npm test`.

## Cuentas editoriales sin correo
El rol Periodista admite un nombre de usuario sin correo electrónico. Las contraseñas iniciales o restablecidas por el superwebmaster se deben cambiar antes de usar cualquier acción privada. Para matricular las dos cuentas Marce y René: actualizar Code.gs en Apps Script, configurar temporalmente la propiedad privada CNPLUS_TEMP_JOURNALIST_PASSWORD, ejecutar crearPeriodistasComunicaNeaPlus() y actualizar la implementación web existente con una nueva versión. La función migra la hoja Users, conserva las cuentas preexistentes y elimina la propiedad de contraseña al terminar. Los usuarios ingresan en /cuenta.html con marce o rene. Nunca guardar una contraseña inicial en GitHub.
