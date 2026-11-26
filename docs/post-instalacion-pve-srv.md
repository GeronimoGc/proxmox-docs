# Guía de Post-Instalación: Primeros Pasos en Proxmox VE 8.2.2

Procedimiento sencillo para dejar tu servidor Proxmox actualizado y listo para usar de forma gratuita.

---

## 1. Conexión Web por Navegador
1. Abre tu navegador (Chrome, Firefox, Brave o Edge) en tu computador o laptop.
2. Escribe: `https://TU-IP:8006` (ejemplo: `https://10.2.0.208:8006`).
3. Si el navegador advierte que la conexión no es privada, pulsa en **"Configuración avanzada"** y luego en **"Continuar a la dirección (no seguro)"**.
4. Inicia sesión con:
   - **Usuario:** `root`
   - **Contraseña:** La que creaste en el paso 4 de la instalación.

---

## 2. El Aviso de Suscripción (Subscription Nag)
- Al entrar saldrá una pequeña ventana que dice "No valid subscription".
- Proxmox es 100% gratuito. Este aviso es únicamente para empresas que compran soporte comercial. Solo haz clic en **"Aceptar"**.

---

## 3. Abrir la Consola Web
1. En la columna izquierda, haz clic sobre el nodo (ejemplo: `srv`).
2. Haz clic en la opción **">_ Consola"**.
3. Se abrirá la terminal web en pantalla.

---

## 4. Ejecutar el Script de Ayuda Comunitario
Copia y pega este comando en la consola:

```bash
bash -c "$(curl -fsSL https://community-scripts.github.io/ProxmoxVE/post-pve-install.sh)"
```

### Respuestas a las preguntas del asistente:
- **Start script:** `y` (Sí)
- **Modern deb822 sources:** `<OK>`
- **Disable 'pve-enterprise' repo:** `yes` (Desactiva el repositorio de pago)
- **Add 'pve-no-subscription' repo:** `yes` (Activa el repositorio gratuito oficial)
- **Disable subscription nag:** `yes` (Quita el aviso molesto de suscripción)
- **Disable High Availability (HA):** `yes` (Ahorra memoria RAM en servidores únicos)
- **Disable Corosync for Cluster:** `yes` (Evita errores de cluster si es un solo servidor)
- **Reboot now:** `yes` (Reinicia el servidor para dejarlo impecable)

---

## 5. ¡Listo!
Tu servidor ahora está actualizado, limpio y listo para crear tus primeras Máquinas Virtuales (VM) o Contenedores (LXC).
