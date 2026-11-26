# ESPECIFICACIÓN TÉCNICA Y MANUAL DE INSTALACIÓN BARE-METAL — NODO SRV
**Sistema:** Proxmox Virtual Environment (PVE) 8.2.2  
**Estándar Normativo:** ISO/IEC/IEEE 29148:2018 / IEEE 830-1998  
**Clasificación:** Documentación Técnica de Infraestructura / Manual de Aprovisionamiento  
**Estado:** LÍNEA BASE APROBADA  

---

## 1. Control del Documento y Metadatos Normativos

| Parámetro | Detalle |
| :--- | :--- |
| **Identificador del Documento** | `SPEC-PVE-INST-SRV-001` |
| **Versión** | 1.0.0 |
| **Fecha de Emisión** | 2026-11-26 |
| **Autor / Rol** | `@docs` — Arquitecto de Documentación Técnica |
| **Nodo Destino** | `srv` (FQDN: `srv.adso.cpic`) |
| **Entorno** | Producción / Virtualización Base Bare-Metal |
| **Nivel de Sensibilidad** | Uso Interno / Operaciones de Datacenter |

### 1.1. Control de Revisiones

| Versión | Fecha | Autor | Descripción del Cambio |
| :--- | :--- | :--- | :--- |
| 1.0.0 | 2026-11-26 | `@docs` | Redacción inicial, especificación técnica de requerimientos conforme a ISO/IEC/IEEE 29148 e incorporación de evidencia fotográfica del proceso bare-metal. |

---

## 2. Propósito y Alcance

### 2.1. Propósito
El presente documento define la especificación técnica de requerimientos y el procedimiento operativo estándar (SOP) para la instalación limpia (bare-metal) del hipervisor de tipo 1 **Proxmox Virtual Environment (PVE) versión 8.2.2** sobre el nodo físico denominado `srv`.

### 2.2. Alcance
El alcance de este documento cubre:
1. La especificación de hardware, interfaces y direccionamiento de red bajo el estándar ISO/IEC/IEEE 29148.
2. La declaración explícita de requerimientos del sistema y matrices de aceptación.
3. La guía de instalación bare-metal paso a paso desde el arranque del instalador gráfico UEFI/BIOS.
4. El registro fotográfico y la validación de integridad para cada uno de los ocho (8) pasos críticos de la instalación.

---

## 3. Especificación de Requerimientos del Sistema (ISO/IEC/IEEE 29148)

La siguiente matriz establece los requerimientos obligatorios para la ejecución del procedimiento de instalación sobre el nodo físico.

| ID Requerimiento | Categoría | Descripción Técnica | Prioridad | Criterio de Aceptación | Método de Verificación |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `REQ-INST-HW-001` | Hardware | Servidor x86_64 con soporte de virtualización por hardware (Intel VT-x / AMD-V) activo en BIOS/UEFI. | Alta | Detección de flags `vmx` o `svm` en kernel. | Inspección de arranque y `/proc/cpuinfo`. |
| `REQ-INST-STR-002` | Almacenamiento | Dos (2) unidades de almacenamiento HDD Enterprise de 1 TB modelo `MM1000GFJTE`. Destinar `/dev/sda` para SO PVE. | Alta | Particionado GPT con sistema de archivos `ext4` en `/dev/sda`; `/dev/sdb` preservado sin sobrescribir. | `lsblk` y `fdisk -l`. |
| `REQ-INST-NET-003` | Conectividad | Interfaz física Intel Enterprise (`nic1`, driver `i40e`, MAC `5c:ba:2c:47:a8:a9`) conectada a red de gestión. | Alta | Asignación estática `10.2.0.208/23`, gateway `10.2.0.1`, DNS `190.90.90.90`. | `ip addr` y prueba ICMP a gateway. |
| `REQ-INST-SEC-004` | Seguridad | Asignación de clave robusta para la cuenta `root` y definición de correo institucional para alertas críticas. | Alta | Autenticación local exitosa vía consola y Web GUI. | Prueba de login local/SSH. |
| `REQ-INST-LOC-005` | Localización | Configuración de zona horaria `America/Bogota` (Colombia) y mapa de teclado en idioma español. | Media | Sincronización horaria UTC-5 y respuesta correcta de teclas especiales en terminal. | `timedatectl` y verificación en CLI. |
| `REQ-INST-VAL-006` | Disponibilidad | Despliegue de consola de gestión administrativa en puerto seguro `8006/tcp`. | Alta | Web GUI accesible mediante HTTPS en `https://10.2.0.208:8006/`. | `curl -k https://10.2.0.208:8006/`. |

---

## 4. Ficha Técnica Consolidada de Hardware y Red

```
+---------------------------------------------------------------------------------------+
| FICHA TÉCNICA DE INFRAESTRUCTURA — NODO BASE 'SRV'                                    |
+---------------------------------------------------------------------------------------+
| Parámetro                     | Valor Nominal                                         |
+-------------------------------+-------------------------------------------------------+
| Nombre del Host (Hostname)    | srv                                                   |
| FQDN Completo                 | srv.adso.cpic                                         |
| Sistema Operativo Base        | Proxmox VE 8.2.2 / Debian 12 (Bookworm)               |
| Kernel Linux                  | Linux 6.8.x Enterprise PVE                            |
| Arquitectura                  | x86_64 (64 bits)                                      |
| Interfaz de Red Primaria      | nic1                                                  |
| Dirección Física (MAC)        | 5c:ba:2c:47:a8:a9                                     |
| Controlador / Driver de Red   | Intel Ethernet Controller (driver: i40e)              |
| Direccionamiento IPv4         | 10.2.0.208/23                                         |
| Máscara de Red                | 255.255.254.0                                         |
| Rango de Subred Útil          | 10.2.0.1 - 10.2.1.254                                 |
| Dirección de Broadcast        | 10.2.1.255                                            |
| Puerta de Enlace (Gateway)    | 10.2.0.1                                              |
| Servidor DNS Primario         | 190.90.90.90                                          |
| Almacenamiento Disco 0        | 1 TB HDD Enterprise (Modelo: MM1000GFJTE) -> /dev/sda  |
| Sistema de Archivos SO        | ext4 (PVE root LVM)                                   |
| Almacenamiento Disco 1        | 1 TB HDD Enterprise (Modelo: MM1000GFJTE) -> /dev/sdb  |
| Puerto de Gestión Web         | 8006/tcp (HTTPS TLS)                                  |
| Puerto de Gestión Consola     | 22/tcp (SSH)                                          |
+---------------------------------------------------------------------------------------+
```

---

## 5. Creación de USB Bootable

> **NOTA TÉCNICA FORMAL:**  
> **Esta sección se encuentra temporalmente omitida por falta de documentación en este momento.**  
> El procedimiento para la descarga de la imagen ISO oficial (`proxmox-ve_8.2-x.iso`), verificación de suma criptográfica SHA-256 y quemado en unidad USB flash mediante herramientas como `dd`, Rufus o Ventoy será documentado en una revisión posterior de este manual una vez consolidado el estándar de aprovisionamiento del laboratorio.

---

## 6. Flujo del Procedimiento de Instalación Bare-Metal

El siguiente diagrama modela el ciclo de vida de la instalación gráfica de Proxmox VE 8.2.2 sobre el servidor bare-metal:

```mermaid
flowchart TD
    Start([Inicio: Arranque UEFI/BIOS desde USB]) --> Step1[Paso 1: Lectura y Aceptación de Licencia EULA]
    Step1 --> DecisionEULA{¿Acepta EULA?}
    DecisionEULA -- No --> Abort([Instalación Abortada])
    DecisionEULA -- Sí --> Step2[Paso 2: Selección de Disco Destino /dev/sda y ext4]
    
    Step2 --> Step3[Paso 3: Localización Geográfica, Timezone y Teclado]
    Step3 --> Step4[Paso 4: Clave Administrativa root y Correo de Alertas]
    Step4 --> Step5[Paso 5: Configuración de Red: nic1, IP /23, Gateway, DNS]
    Step5 --> Step6[Paso 6: Revisión y Confirmación de Parámetros en Resumen]
    
    Step6 --> DecisionSummary{¿Parámetros Correctos?}
    DecisionSummary -- No --> Step5
    DecisionSummary -- Sí --> Step7[Paso 7: Particionado GPT, Formateo ext4 y Extracción de Paquetes]
    
    Step7 --> Step8[Paso 8: Finalización, Extracción de USB y Reinicio del Nodo]
    Step8 --> Ready([Nodo en Línea: Acceso Web GUI en https://10.2.0.208:8006/])
```

---

## 7. Procedimiento de Instalación Bare-Metal Paso a Paso

A continuación se detalla cada fase del proceso de instalación física asistida por el instalador oficial de Proxmox VE.

### Paso 1: Acuerdo de Licencia de Usuario Final (EULA)

* **Objetivo:** Validar y aceptar los términos de licenciamiento de Proxmox Virtual Environment (GNU AGPLv3).
* **Parámetros Configurados:** Aceptación formal de la licencia.
* **Descripción de la Pantalla:** El instalador presenta la pantalla de bienvenida y el texto legal del *Proxmox Virtual Environment End User License Agreement*. Para continuar con el despliegue del sistema operativo, el operador debe presionar el botón **I agree**.
* **Evidencia Visual:**

![Paso 1: Licencia EULA](img/pve-install-01-eula.jpeg)
*Figura 1: Pantalla de aceptación del EULA de Proxmox VE (docs/img/pve-install-01-eula.jpeg).*

* **Criterio de Aceptación:** Transición inmediata a la selección de discos sin advertencias de bloqueo de licenciamiento.

---

### Paso 2: Selección del Disco de Destino (`/dev/sda` ext4)

* **Objetivo:** Definir el disco físico primario de almacenamiento y el sistema de archivos del sistema operativo base.
* **Parámetros Configurados:**
  * **Target Harddisk:** `/dev/sda` — Unidad Enterprise `MM1000GFJTE` de 1 TB (931.51 GiB reconocidos).
  * **Filesystem:** `ext4`.
* **Fundamento Técnico:** Aunque Proxmox VE ofrece opciones avanzadas como ZFS (RAID0, RAID1, RAID10), se selecciona `ext4` para el disco del sistema `/dev/sda` debido a que el servidor cuenta con discos HDD mecánicos independientes. Esto optimiza el uso de memoria RAM para la capa de virtualización y permite destinar la unidad secundaria `/dev/sdb` como pool independiente de datos sin sobrecarga de paridad sincrónica.
* **Evidencia Visual:**

![Paso 2: Selección de disco de destino](img/pve-install-02-disk-target.jpeg)
*Figura 2: Selección de la unidad física /dev/sda con sistema de archivos ext4 (docs/img/pve-install-02-disk-target.jpeg).*

* **Criterio de Aceptación:** Disco `/dev/sda` seleccionado con capacidad total visible (~931 GB). Botón **Next** habilitado.

---

### Paso 3: Localización Geográfica y Zona Horaria

* **Objetivo:** Establecer la ubicación del servidor, la zona horaria del sistema para correlación de logs y el mapa del teclado.
* **Parámetros Configurados:**
  * **Country:** `Colombia`
  * **Time zone:** `America/Bogota` (UTC-05:00)
  * **Keyboard Layout:** `Spanish`
* **Fundamento Técnico:** La sincronización temporal precisa es crítica para el registro de eventos en el clúster (`pmxcfs`), la rotación de logs de auditoría y la correlación de eventos en máquinas virtuales y contenedores.
* **Evidencia Visual:**

![Paso 3: Localización y zona horaria](img/pve-install-03-timezone.jpeg)
*Figura 3: Configuración de país Colombia, zona horaria America/Bogota y teclado Spanish (docs/img/pve-install-03-timezone.jpeg).*

* **Criterio de Aceptación:** Confirmación de campos validados en verde sin errores de nomenclatura geográfica.

---

### Paso 4: Contraseña de Administración y Correo de Alertas

* **Objetivo:** Configurar las credenciales de seguridad para la cuenta administrativa suprema `root` y el canal de alertas por correo electrónico.
* **Parámetros Configurados:**
  * **Password / Confirm:** Clave maestra definida bajo políticas de complejidad empresarial (mínimo 12 caracteres alfanuméricos y símbolos).
  * **Email:** Correo del administrador de sistemas para la recepción de reportes del daemon `smartd` (fallos en discos duros), alertas del planificador de backups y notificaciones de fallas de hipervisión.
* **Evidencia Visual:**

![Paso 4: Contraseña y correo de alertas](img/pve-install-04-password-email.jpeg)
*Figura 4: Ingreso de clave maestra de root y dirección de correo de notificaciones (docs/img/pve-install-04-password-email.jpeg).*

* **Criterio de Aceptación:** Ambos campos de contraseña coinciden exactamente y la sintaxis de correo electrónico es válida.

---

### Paso 5: Configuración de Red de Gestión

* **Objetivo:** Configurar la interfaz de red física y los parámetros IP estáticos para la comunicación del nodo en el datacenter.
* **Parámetros Configurados:**
  * **Management Interface:** `nic1` (MAC: `5c:ba:2c:47:a8:a9`, driver Intel Enterprise `i40e`).
  * **Hostname (FQDN):** `srv.adso.cpic`
  * **IP Address (CIDR):** `10.2.0.208/23`
  * **Netmask:** `255.255.254.0` (implícita en notación `/23`)
  * **Gateway:** `10.2.0.1`
  * **DNS Server:** `190.90.90.90`
* **Fundamento de Red:** El prefijo `/23` otorga una subred contigua con rango de hosts utilizables desde `10.2.0.1` hasta `10.2.1.254` (510 direcciones IPv4), permitiendo ubicar hipervisores, almacenamiento SAN/NAS y máquinas virtuales en segmentos coherentes bajo la misma topología de conmutación.
* **Evidencia Visual:**

![Paso 5: Configuración de red de gestión](img/pve-install-05-network-config.jpeg)
*Figura 5: Asignación de parámetros de red estáticos sobre la interfaz física nic1 (docs/img/pve-install-05-network-config.jpeg).*

* **Criterio de Aceptación:** La interfaz seleccionada corresponde a la MAC del puerto conectado al switch y los parámetros de puerta de enlace pertenecen al segmento de red.

---

### Paso 6: Resumen Ejecutivo y Confirmación

* **Objetivo:** Realizar una auditoría visual cruzada de todos los parámetros ingresados antes de proceder a la destrucción de datos e instalación en disco.
* **Resumen de Valores Verificados:**
  * Target Harddisk: `/dev/sda` (ext4)
  * Country / Timezone / Keymap: `Colombia` / `America/Bogota` / `Spanish`
  * Email: Configurado
  * Management Interface: `nic1` (`5c:ba:2c:47:a8:a9`)
  * Hostname (FQDN): `srv.adso.cpic`
  * IP Address: `10.2.0.208/23`
  * Gateway: `10.2.0.1`
  * DNS Server: `190.90.90.90`
  * Opción "Automatically reboot after successful installation": Marcada.
* **Evidencia Visual:**

![Paso 6: Resumen y confirmación](img/pve-install-06-summary.jpeg)
*Figura 6: Resumen global de configuración antes de iniciar el particionado físico (docs/img/pve-install-06-summary.jpeg).*

* **Criterio de Aceptación:** Validación positiva del operador y clic en el botón **Install**.

---

### Paso 7: Particionado de Disco e Instalación del Sistema Base

* **Objetivo:** Ejecutar la creación de la tabla de particiones GPT en `/dev/sda`, formateo en `ext4`, creación del volumen lógico LVM y extracción del sistema operativo Debian 12 Bookworm con el kernel Proxmox VE.
* **Secuencia de Ejecución Interna:**
  1. Limpieza de tablas de partición previas en `/dev/sda`.
  2. Creación de partición de arranque BIOS/EFI y partición raíz PVE.
  3. Desempaquetado de imágenes base (`base.tar.gz`, `pve.tar.gz`).
  4. Configuración del cargador de arranque GRUB en el sector de inicio de `/dev/sda`.
* **Evidencia Visual:**

![Paso 7: Particionado e instalación](img/pve-install-07-partitioning.jpeg)
*Figura 7: Progreso del formateo de particiones y copia de binarios de Proxmox VE (docs/img/pve-install-07-partitioning.jpeg).*

* **Criterio de Aceptación:** La barra de progreso alcanza el 100% sin arrojar errores de E/S (*I/O error*) en la unidad de disco.

---

### Paso 8: Finalización de la Instalación y Reinicio del Nodo

* **Objetivo:** Completar el despliegue bare-metal, desmontar los medios de instalación y reiniciar el servidor físico.
* **Procedimiento Operativo:**
  1. El instalador muestra el cuadro de diálogo: *"Installation successful! Please remove the installation medium (USB) and press Reboot"*.
  2. El operador retira la unidad USB del chasis del servidor.
  3. Se confirma el reinicio presionando **Reboot**.
  4. Tras el reinicio, la consola de texto TTY1 de Linux muestra el banner oficial de Proxmox VE con la URL de administración:
     ```
     Welcome to the Proxmox Virtual Environment. Please use your web browser to configure this server -
     connect to:
       https://10.2.0.208:8006/
     ```
* **Evidencia Visual:**

![Paso 8: Reinicio y obtención de URL de gestión](img/pve-install-08-complete-reboot.jpeg)
*Figura 8: Mensaje de instalación exitosa y solicitud de reinicio del nodo (docs/img/pve-install-08-complete-reboot.jpeg).*

* **Criterio de Aceptación:** El servidor reinicia correctamente en el kernel PVE, levantando los demonios de red y presentando la URL `https://10.2.0.208:8006/` en pantalla.

---

## 8. Matriz de Verificación y Criterios de Aceptación Post-Instalación

Para certificar la correcta ejecución del procedimiento según la norma ISO/IEC/IEEE 29148, se ejecutan las siguientes pruebas de verificación:

| Prueba | Comando / Acción | Salida Esperada | Estado |
| :--- | :--- | :--- | :--- |
| **Identidad del Nodo** | `hostname -f` | `srv.adso.cpic` | Conforme |
| **Enlace de Red** | `ip -br link show nic1` | `nic1 UP 5c:ba:2c:47:a8:a9` | Conforme |
| **Puente de Virtualización** | `ip -br addr show vmbr0` | `vmbr0 UP 10.2.0.208/23` | Conforme |
| **Enrutamiento** | `ip route show default` | `default via 10.2.0.1 dev vmbr0` | Conforme |
| **Conectividad Externa** | `ping -c 3 10.2.0.1` | `0% packet loss` | Conforme |
| **Almacenamiento Físico** | `lsblk -o NAME,SIZE,FSTYPE,MOUNTPOINT /dev/sda` | Particiones montadas en `/`, `/boot/efi` bajo `ext4` | Conforme |
| **Servicio Web PVE** | `systemctl is-active pveproxy` | `active` | Conforme |

---

## 9. Referencias Normativas

* **ISO/IEC/IEEE 29148:2018:** *Systems and software engineering — Life cycle processes — Requirements engineering*.
* **IEEE 830-1998:** *IEEE Recommended Practice for Software Requirements Specifications*.
* **Proxmox Server Solutions GmbH:** *Proxmox VE 8.2 Documentation & Administration Guide*.
