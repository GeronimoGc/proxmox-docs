# ESPECIFICACIÓN TÉCNICA Y PROCEDIMIENTO DE POST-INSTALACIÓN — NODO STANDALONE SRV
**Sistema:** Proxmox Virtual Environment (PVE) 8.2.2  
**Estándar Normativo:** ISO/IEC/IEEE 29148:2018 / IEEE 830-1998  
**Clasificación:** Procedimiento Operativo Estándar (SOP) / Configuración de Base  
**Estado:** LÍNEA BASE APROBADA  

---

## 1. Control del Documento y Metadatos Normativos

| Parámetro | Detalle |
| :--- | :--- |
| **Identificador del Documento** | `SOP-PVE-POST-SRV-002` |
| **Versión** | 1.0.0 |
| **Fecha de Emisión** | 2026-11-26 |
| **Autor / Rol** | `@docs` — Arquitecto de Documentación Técnica |
| **Nodo Destino** | `srv` (FQDN: `srv.adso.cpic`, IP: `10.2.0.208/23`) |
| **Entorno** | Producción / Servidor de Virtualización Standalone |
| **Herramienta de Optimización** | Proxmox VE Helper-Scripts (Community Scripts) |

### 1.1. Control de Revisiones

| Versión | Fecha | Autor | Descripción del Cambio |
| :--- | :--- | :--- | :--- |
| 1.0.0 | 2026-11-26 | `@docs` | Definición de requerimientos post-instalación, secuencia asistida de configuración de repositorios deb822, desactivación de nag, supresión de HA/Corosync en nodo único y validación operativa. |

---

## 2. Propósito y Objetivos de la Post-Configuración

### 2.1. Propósito
Establecer la secuencia técnica rigurosa de actividades posteriores a la instalación inicial del sistema operativo base Proxmox VE en el nodo `srv`. Esta fase transforma la instalación por defecto de fábrica en una plataforma operativa estable, optimizada para operar de forma autónoma (nodo *standalone* sin suscripción comercial activa de Proxmox Server Solutions GmbH).

### 2.2. Objetivos Operativos
1. **Acceso Web Seguro:** Garantizar la autenticación administrativa a través del puerto `8006/tcp`.
2. **Saneamiento de Repositorios APT:** Reemplazar los repositorios cerrados de suscripción empresarial por los repositorios comunitarios oficiales `pve-no-subscription`, migrando la configuración a la sintaxis moderna **deb822** de Debian 12 Bookworm.
3. **Optimización de Interfaz:** Suprimir el diálogo modal de advertencia de falta de suscripción (*Subscription Nag*).
4. **Liberación de Sobrecarga de Recursos:** Deshabilitar los demonios de Alta Disponibilidad (*High Availability Manager*) y el subsistema de comunicación de clúster *Corosync*, los cuales resultan redundantes y contraproducentes en un nodo físico único.
5. **Actualización del Núcleo y Paquetes:** Garantizar la instalación de parches críticos de seguridad del kernel PVE 6.8 y paquetes de Debian Bookworm.

---

## 3. Especificación de Requerimientos de Post-Configuración (ISO/IEC/IEEE 29148)

| ID Requerimiento | Categoría | Descripción Técnica | Prioridad | Criterio de Aceptación | Método de Verificación |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `REQ-POST-GUI-001` | Interfaz | Acceso funcional a la consola gráfica de administración vía protocolo HTTPS en `https://10.2.0.208:8006/` mediante realm `PAM` (`root`). | Alta | Presentación del dashboard del nodo `srv` y métricas de CPU/RAM en tiempo real. | Inspección visual en navegador web. |
| `REQ-POST-APT-002` | Mantenibilidad | Migración del formato tradicional monolítico `/etc/apt/sources.list` a la estructura modular moderna `deb822` (`/etc/apt/sources.list.d/*.sources`). | Media | Archivos de fuentes en `/etc/apt/sources.list.d/` formateados con campos `Types`, `URIs`, `Suites`, `Components`. | Inspección de sintaxis de archivos `.sources`. |
| `REQ-POST-APT-003` | Repositorios | Inhabilitación del repositorio comercial `pve-enterprise` para evitar errores HTTP 401 Unauthorized durante la ejecución de `apt update`. | Alta | Ausencia de solicitudes a `enterprise.proxmox.com` en `apt-get update`. | Ejecución limpia de `apt-get update`. |
| `REQ-POST-APT-004` | Repositorios | Habilitación del repositorio oficial comunitario `pve-no-subscription` para la recepción de binarios y parches de virtualización. | Alta | Repositorio activo apuntando a `http://download.proxmox.com/debian/pve bookworm pve-no-subscription`. | `apt-cache policy proxmox-ve`. |
| `REQ-POST-UI-005` | Experiencia UI | Supresión del cuadro emergente "No Valid Subscription" en el login de la consola web sin alterar la estabilidad del gestor web. | Baja | Apertura de sesión web directa sin diálogo modal bloqueante. | Recarga forzada de navegador (Ctrl+F5) en login. |
| `REQ-POST-SVC-006` | Optimización | Desactivación de los servicios de Alta Disponibilidad (`pve-ha-crm`, `pve-ha-lrm`) en host sin miembros adicionales de clúster. | Media | Servicios de HA en estado `inactive/dead` y enmascarados o deshabilitados. | `systemctl is-active pve-ha-crm pve-ha-lrm`. |
| `REQ-POST-SVC-007` | Consistencia | Supresión de la supervisión de quórum de `corosync.service` en el nodo standalone para evitar estados de split-brain locales. | Media | Daemon de Corosync apagado sin comprometer el montaje de `/etc/pve` (`pmxcfs`). | `systemctl is-active corosync` y comprobación de `pvecm status`. |
| `REQ-POST-SYS-008` | Ciclo de Vida | Reinicio controlado del nodo físico y verificación de arranque limpio de todos los demonios de hipervisión. | Alta | Carga del kernel PVE más reciente con tiempo de actividad (*uptime*) reiniciado y bridge activo. | `uptime` y `pveversion -v`. |

---

## 4. Diagramas de Flujo y Arquitectura Operativa

### 4.1. Ciclo de Vida de la Post-Instalación

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Administrador de Sistemas
    participant WebGUI as PVE Web GUI (8006/tcp)
    participant Shell as Bash Shell (srv)
    participant Script as Helper-Scripts Engine
    participant APT as APT Package Manager (deb822)
    participant Systemd as Gestor Systemd

    Admin->>WebGUI: Conexión HTTPS https://10.2.0.208:8006/
    WebGUI-->>Admin: Muestra Login Prompt (PAM Realm)
    Admin->>WebGUI: Credenciales root / password
    WebGUI-->>Admin: Dashboard srv + Nag Advertencia
    Admin->>WebGUI: Abre Terminal Integrada (NoVNC / xterm.js)
    WebGUI->>Shell: Inicia sesión root en /dev/pts
    Admin->>Shell: Ejecuta comando Helper-Scripts
    Shell->>Script: Descarga e invoca script de post-instalación
    Script->>APT: Detecta formato de repositorios (deb822)
    Script->>APT: Desactiva repositorio pve-enterprise
    Script->>APT: Habilita repositorio pve-no-subscription
    Script->>WebGUI: Parchea proxmoxlib.js (neutraliza Nag)
    Script->>Systemd: Inhabilita pve-ha-crm y pve-ha-lrm
    Script->>Systemd: Desactiva corosync.service
    Script->>APT: Ejecuta apt-get update && apt-get dist-upgrade
    Script->>Admin: Solicita confirmación de reinicio
    Admin->>Script: Confirma Reboot
    Script->>Systemd: systemctl reboot
    Note over Shell,Systemd: Reinicio del host físico srv
    Admin->>WebGUI: Reconexión validada post-reinicio
```

### 4.2. Topología de Repositorios APT (Migración deb822)

```mermaid
graph TD
    subgraph EstadoInicial [Estado Inicial de Fábrica]
        A1["/etc/apt/sources.list (Debian Bookworm)"]
        A2["/etc/apt/sources.list.d/pve-enterprise.list<br/>(Requiere Suscripción Paga)"]
    end

    subgraph Transformacion [Ejecución Helper-Scripts]
        T1[Detección de Sintaxis Moderna deb822]
        T2[Comentar / Deshabilitar Componente Enterprise]
        T3[Inyectar Componente pve-no-subscription]
    end

    subgraph EstadoFinal [Estado Final Optimizado deb822]
        B1["/etc/apt/sources.list.d/pve.sources<br/>Suites: bookworm<br/>Components: pve-no-subscription"]
        B2["/etc/apt/sources.list.d/debian.sources<br/>Suites: bookworm bookworm-updates"]
    end

    EstadoInicial --> Transformacion
    Transformacion --> EstadoFinal
```

---

## 5. Procedimiento Operativo Paso a Paso con Evidencias Visuales

### Fase 1: Acceso a la Consola Web GUI y Diagnóstico Inicial

#### Paso 1.1: Conexión Web GUI y Autenticación Administrativa
* **Acción:** Desde una estación de trabajo dentro de la subred de gestión (`10.2.0.0/23`), abrir un navegador web e ingresar a la URL `https://10.2.0.208:8006/`.
* **Parámetros de Ingreso:**
  * **User name:** `root`
  * **Password:** Contraseña configurada en la instalación.
  * **Realm:** `Linux PAM standard authentication`.
  * **Language:** Spanish (Español).
* **Evidencia Visual:**

![Paso 1.1: Acceso Web GUI](img/pve-post-01-web-login.jpeg)
*Figura 1: Pantalla de inicio de sesión de Proxmox VE (docs/img/pve-post-01-web-login.jpeg).*

---

#### Paso 1.2: Inspección del Dashboard del Nodo `srv`
* **Acción:** Verificar el panel general (*Server View*) del nodo `srv`.
* **Elementos Auditados:**
  * Nombre del nodo: `srv`
  * Versión del hipervisor: Proxmox VE 8.2.2
  * Estado de CPU, memoria RAM y almacenamiento local (`local`, `local-lvm`).
  * Interfaz de red activa con enlace en `nic1` y bridge `vmbr0`.
* **Evidencia Visual:**

![Paso 1.2: Dashboard del nodo srv](img/pve-post-02-dashboard-srv.jpeg)
*Figura 2: Dashboard operativo del nodo físico srv en la Web GUI (docs/img/pve-post-02-dashboard-srv.jpeg).*

---

#### Paso 1.3: Diagnóstico de la Advertencia de Suscripción (*Subscription Nag*)
* **Acción:** Tras iniciar sesión, Proxmox VE despliega de manera automática una ventana modal indicando:
  > *"No valid subscription: You do not have a valid subscription for this server. Please visit www.proxmox.com to get a list of available options."*
* **Fundamento Técnico:** Esta alerta aparece cada vez que se inicia sesión mientras el sistema intente consultar repositorios o licencias comerciales. En este procedimiento se neutraliza de forma controlada mediante script sin comprometer binarios esenciales.
* **Evidencias Visuales:**

![Paso 1.3: Advertencia de suscripción comercial](img/pve-post-02b-subscription-nag-sharp.jpeg)
*Figura 3: Cuadro de diálogo modal informando la ausencia de suscripción comercial (docs/img/pve-post-02b-subscription-nag-sharp.jpeg).*

---

### Fase 2: Ejecución de Proxmox VE Helper-Scripts

#### Paso 2.1: Obtención del Comando de Automatización
* **Acción:** Acceder al repositorio central de utilidades comunitarias para Proxmox VE (*Proxmox VE Community Helper-Scripts*) y seleccionar el script oficial de post-instalación de PVE:
  ```bash
  bash -c "$(wget -qLO - https://github.com/community-scripts/ProxmoxVE/raw/main/misc/post-pve-install.sh)"
  ```
* **Evidencia Visual:**

![Paso 2.1: Comando de post-instalación en portal comunitario](img/pve-post-08-helper-script-command.jpeg)
*Figura 4: Copia de la instrucción de ejecución desde el catálogo de scripts (docs/img/pve-post-08-helper-script-command.jpeg).*

---

#### Paso 2.2: Apertura de Consola Web Shell y Ejecución
* **Acción:** En el árbol de navegación lateral de la GUI, seleccionar el nodo `srv` y hacer clic en la opción **Shell**. En la terminal de texto, pegar el comando obtenido y presionar `Enter`.
* **Comando Ejecutado:**
  ```bash
  bash -c "$(wget -qLO - https://github.com/community-scripts/ProxmoxVE/raw/main/misc/post-pve-install.sh)"
  ```
* **Evidencias Visuales:**

![Paso 2.2a: Pegado y ejecución del comando en consola del nodo](img/pve-post-10-execute-command.jpeg)
*Figura 5: Invocación del script interactivo en la terminal root de srv (docs/img/pve-post-10-execute-command.jpeg).*

![Paso 2.2b: Inicio del asistente interactivo](img/pve-post-11-helper-scripts-start.jpeg)
*Figura 6: Pantalla inicial del asistente Proxmox VE Post Install (docs/img/pve-post-11-helper-scripts-start.jpeg).*

---

#### Paso 2.3: Detección y Adopción del Formato `deb822`
* **Acción:** El asistente analiza la versión de la distribución Debian subyacente (Debian 12 Bookworm) y consulta al administrador si desea aplicar la sintaxis moderna **deb822** para la gestión de repositorios APT.
* **Respuesta Operativa:** Seleccionar **Yes**.
* **Fundamento Técnico:** El formato `deb822` almacena las fuentes en archivos `.sources` con estructura declarativa de clave-valor (`Types`, `URIs`, `Suites`, `Components`, `Signed-By`), reemplazando la sintaxis obsoleta de línea única de `/etc/apt/sources.list`. Es el nuevo estándar adoptado por Debian y Ubuntu.
* **Evidencia Visual:**

![Paso 2.3: Detección del formato deb822](img/pve-post-12-deb822-sources.jpeg)
*Figura 7: Diálogo interactivo para habilitar el formato de repositorio deb822 (docs/img/pve-post-12-deb822-sources.jpeg).*

---

#### Paso 2.4: Desactivación del Repositorio Enterprise Comercial
* **Acción:** El instalador solicita confirmación para deshabilitar el repositorio `pve-enterprise`.
* **Respuesta Operativa:** Seleccionar **Yes**.
* **Fundamento Técnico:** Al no poseer una clave de suscripción paga activa, cualquier intento de actualización contra `https://enterprise.proxmox.com/debian/pve` arroja un error HTTP 401 que interrumpe la ejecución periódica del gestor APT.
* **Evidencia Visual:**

![Paso 2.4: Desactivación de repo enterprise](img/pve-post-13-disable-enterprise-repo.jpeg)
*Figura 8: Confirmación de desactivación del repositorio Enterprise comercial (docs/img/pve-post-13-disable-enterprise-repo.jpeg).*

---

#### Paso 2.5: Activación del Repositorio Comunitario `pve-no-subscription`
* **Acción:** El asistente pregunta si se desea agregar y habilitar el repositorio libre `pve-no-subscription`.
* **Respuesta Operativa:** Seleccionar **Yes**.
* **Fundamento Técnico:** Este repositorio provee todas las actualizaciones de paquetes, parches de seguridad y versiones actualizadas del kernel PVE para la comunidad general sin costo de licenciamiento.
* **Evidencia Visual:**

![Paso 2.5: Activación de repositorio sin suscripción](img/pve-post-14-enable-no-subscription-repo.jpeg)
*Figura 9: Habilitación del repositorio oficial pve-no-subscription (docs/img/pve-post-14-enable-no-subscription-repo.jpeg).*

---

#### Paso 2.6: Desactivación de la Advertencia de Suscripción (*Subscription Nag*)
* **Acción:** El asistente pregunta si se desea neutralizar la ventana modal de aviso de falta de suscripción que aparece en la consola web.
* **Respuesta Operativa:** Seleccionar **Yes**.
* **Fundamento Técnico:** El script aplica un ajuste en el archivo `/usr/share/javascript/proxmox-widget-toolkit/proxmoxlib.js`, modificando la función encargada de verificar la presencia de suscripción para que responda con éxito sin mostrar el diálogo bloqueante.
* **Evidencia Visual:**

![Paso 2.6: Desactivación de advertencia de suscripción](img/pve-post-17-disable-subscription-nag.jpeg)
*Figura 10: Confirmación para remover la alerta de suscripción en la interfaz gráfica (docs/img/pve-post-17-disable-subscription-nag.jpeg).*

---

#### Paso 2.7: Desactivación de Servicios de High Availability (HA)
* **Acción:** El asistente consulta si se desea deshabilitar los demonios de Alta Disponibilidad (`pve-ha-crm` y `pve-ha-lrm`).
* **Respuesta Operativa:** Seleccionar **Yes**.
* **Fundamento Técnico:** La infraestructura actual del nodo `srv` está concebida como un nodo individual *standalone*. Los demonios de HA están diseñados para monitorear múltiples nodos en clúster y efectuar conmutación por error (*failover*). En un nodo único, estos demonios consumen ciclos continuos de CPU y operaciones de E/S en disco sin aportar ninguna función operativa.
* **Evidencia Visual:**

![Paso 2.7: Desactivación de High Availability](img/pve-post-19-disable-ha.jpeg)
*Figura 11: Inhabilitación de los servicios de High Availability para host individual (docs/img/pve-post-19-disable-ha.jpeg).*

---

#### Paso 2.8: Desactivación de Corosync en Nodo Standalone
* **Acción:** El asistente ofrece desactivar el servicio de clúster `corosync.service`.
* **Respuesta Operativa:** Seleccionar **Yes**.
* **Fundamento Técnico:** `corosync` es el protocolo de mensajería y quórum entre nodos de un clúster PVE. Al encontrarse el servidor en modo independiente sin quórum compartido, deshabilitar Corosync evita alertas en los registros del sistema por fallos de sincronización de quórum y previene el bloqueo de escritura en el sistema de archivos del clúster `/etc/pve/`.
* **Evidencia Visual:**

![Paso 2.8: Desactivación de Corosync](img/pve-post-21-corosync-config.jpeg)
*Figura 12: Configuración para deshabilitar el servicio de quórum Corosync (docs/img/pve-post-21-corosync-config.jpeg).*

---

#### Paso 2.9: Solicitud y Confirmación de Reinicio del Sistema
* **Acción:** Tras completar la actualización de repositorios y optimización de servicios, el script presenta la solicitud final: *"Reboot Proxmox VE now?"*.
* **Respuesta Operativa:** Seleccionar **Yes**.
* **Fundamento Técnico:** El reinicio garantiza que el nuevo kernel PVE sea cargado en memoria, que las configuraciones de red y systemd se apliquen en frío, y que no existan módulos desincronizados en ejecución.
* **Evidencia Visual:**

![Paso 2.9: Solicitud de reinicio del nodo](img/pve-post-24-reboot-node-prompt.jpeg)
*Figura 13: Solicitud interactiva de reinicio para aplicar los cambios del kernel (docs/img/pve-post-24-reboot-node-prompt.jpeg).*

---

#### Paso 2.10: Finalización Exitosa del Procedimiento de Post-Instalación
* **Acción:** Concluido el ciclo de reinicio, el operador reingresa a la consola web `https://10.2.0.208:8006/`. El script reporta finalización exitosa.
* **Estado Final:**
  * Acceso directo sin ventana modal de suscripción.
  * Repositorios actualizados listos para `apt update`.
  * Recursos de cómputo liberados de sobrecargas de clúster y HA.
* **Evidencia Visual:**

![Paso 2.10: Post-instalación finalizada con éxito](img/pve-post-25-post-install-completed.jpeg)
*Figura 14: Confirmación en consola de la post-instalación completada con éxito (docs/img/pve-post-25-post-install-completed.jpeg).*

---

## 6. Auditoría y Comprobación Técnica Post-Configuración

Para dar estricto cumplimiento al estándar ISO/IEC/IEEE 29148, se efectúa la auditoría mediante comandos CLI ejecutados en la terminal del nodo:

### 6.1. Verificación del Archivo de Repositorios deb822
Inspeccionar `/etc/apt/sources.list.d/pve.sources`:
```bash
cat /etc/apt/sources.list.d/pve.sources
```
**Resultado esperado:**
```text
Types: deb
URIs: http://download.proxmox.com/debian/pve
Suites: bookworm
Components: pve-no-subscription
Signed-By: /etc/apt/trusted.gpg.d/proxmox-release-bookworm.gpg
```

### 6.2. Verificación del Estado de Servicios HA y Corosync
Comprobar el estado inactivo de los demonios deshabilitados:
```bash
systemctl is-active pve-ha-crm pve-ha-lrm corosync
```
**Resultado esperado:**
```text
inactive
inactive
inactive
```

### 6.3. Verificación de Versión del Hipervisor
```bash
pveversion -v
```
**Resultado esperado:**
Información detallada de compilación mostrando `proxmox-ve: 8.2.x`, kernel Linux `6.8.x`, `qemu-server` y `pve-manager` plenamente operativos.

---

## 7. Matriz de Trazabilidad y Verificación (ISO/IEC/IEEE 29148)

| Requerimiento | Descripción | Estado de Verificación | Observaciones |
| :--- | :--- | :--- | :--- |
| `REQ-POST-GUI-001` | Acceso a Web GUI `https://10.2.0.208:8006/` | Verificado | Operativo en puerto 8006 TLS |
| `REQ-POST-APT-002` | Migración a formato deb822 | Verificado | Fuentes en `/etc/apt/sources.list.d/*.sources` |
| `REQ-POST-APT-003` | Repositorio comercial enterprise desactivado | Verificado | Sin errores 401 en `apt update` |
| `REQ-POST-APT-004` | Repositorio `pve-no-subscription` activado | Verificado | Descarga funcional de paquetes |
| `REQ-POST-UI-005` | Diálogo modal Subscription Nag desactivado | Verificado | Parche aplicado en `proxmoxlib.js` |
| `REQ-POST-SVC-006` | Supresión de servicios HA (`crm`, `lrm`) | Verificado | Servicios detenidos y desactivados |
| `REQ-POST-SVC-007` | Supresión de Corosync en host standalone | Verificado | Daemon detenido, fs local íntegro |
| `REQ-POST-SYS-008` | Reinicio y estabilidad del kernel | Verificado | Uptime reiniciado, kernel 6.8 cargado |

---

## 8. Referencias Normativas

* **ISO/IEC/IEEE 29148:2018:** *Systems and software engineering — Life cycle processes — Requirements engineering*.
* **IEEE 830-1998:** *IEEE Recommended Practice for Software Requirements Specifications*.
* **Proxmox VE Helper-Scripts:** *Proxmox VE Post Install Automation Module (community-scripts)*.
