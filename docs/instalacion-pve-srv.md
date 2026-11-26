# Guía Práctica de Instalación de Proxmox VE 8.2.2

Esta guía explica paso a paso cómo instalar Proxmox Virtual Environment en un computador o servidor físico.

---

## 📌 Datos de Ejemplo en esta Guía
Las capturas de pantalla fueron tomadas en un servidor de prácticas:
- **Nombre del servidor (Hostname):** `srv.adso.cpic` (puedes usar `servidor.casa` o `mi-servidor.local`).
- **Dirección IP fija:** `10.2.0.208` (en casa puedes usar `192.168.1.50` o `192.168.0.200`).
- **Puerta de enlace (Router):** `10.2.0.1` (en casa suele ser `192.168.1.1` o `192.168.0.1`).
- **DNS:** `190.90.90.90` (puedes usar `8.8.8.8` de Google o `1.1.1.1` de Cloudflare).
- **Disco duro:** `MM1000GFJTE` 1000 GB (`/dev/sda`).

---

## ⚠️ Paso 0: Preparación de la Memoria USB de Arranque
> **Nota:** Este paso previo de descarga de la ISO y creación de la memoria USB booteable está **omitido temporalmente** por falta de capturas en este momento. Muy pronto se agregará.

---

## 🚀 Pasos de Instalación

### Paso 1: Acuerdo de Licencia (EULA)
- **Imagen:** `docs/img/pve-install-01-eula.jpeg`
- **Acción:** Presionar el botón **"I agree"** (Acepto) en la esquina inferior derecha.

### Paso 2: Elección del Disco Duro de Destino (Target Harddisk)
- **Imagen:** `docs/img/pve-install-02-disk-target.jpeg`
- **Acción:** Seleccionar el disco donde se instalará Proxmox (en la foto: `/dev/sda`).
- **⚠️ Advertencia:** Se borrarán todos los datos del disco seleccionado.

### Paso 3: País, Zona Horaria y Distribución del Teclado
- **Imagen:** `docs/img/pve-install-03-timezone.jpeg`
- **Acción:**
  - Country: `Colombia` (o tu país).
  - Time zone: `America/Bogota` (o tu capital).
  - Keyboard Layout: `Spanish` (Español).

### Paso 4: Contraseña de Administrador y Correo
- **Imagen:** `docs/img/pve-install-04-password-email.jpeg`
- **Acción:** Escribir una contraseña segura para el usuario `root` y un correo de contacto.

### Paso 5: Configuración de Red
- **Imagen:** `docs/img/pve-install-05-network-config.jpeg`
- **Acción:** Asignar la tarjeta de red, el nombre FQDN y la dirección IP estática con su máscara, gateway y DNS.

### Paso 6: Resumen Final
- **Imagen:** `docs/img/pve-install-06-summary.jpeg`
- **Acción:** Revisar que todos los datos sean correctos, marcar la casilla de reinicio automático y hacer clic en **"Install"**.

### Paso 7: Particionado y Copia de Archivos
- **Imagen:** `docs/img/pve-install-07-partitioning.jpeg`
- **Acción:** Esperar entre 3 y 8 minutos a que termine la barra de progreso.

### Paso 8: Reinicio y Pantalla de Acceso
- **Imagen:** `docs/img/pve-install-08-complete-reboot.jpeg`
- **Acción:** Retirar la memoria USB y esperar el reinicio. En pantalla aparecerá la dirección web para conectarse: `https://TU-IP:8006/`.
