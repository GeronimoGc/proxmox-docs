# DESCRIPCIÓN DE LA ARQUITECTURA DEL SISTEMA — NODO BASE 'SRV'
**Sistema:** Infraestructura de Virtualización Proxmox Virtual Environment (PVE)  
**Estándar Normativo:** ISO/IEC/IEEE 42010:2022 / IEEE Std 42010-2011  
**Clasificación:** Descripción de Arquitectura de Sistemas (Architecture Description - AD)  
**Estado:** LÍNEA BASE APROBADA  

---

## 1. Identificación del Documento y Metadatos Normativos

| Parámetro | Detalle |
| :--- | :--- |
| **Identificador del Documento** | `ARCH-PVE-SRV-001` |
| **Versión** | 1.0.0 |
| **Fecha de Emisión** | 2026-11-26 |
| **Autor / Rol** | `@docs` — Arquitecto de Documentación Técnica |
| **Sistema de Interés** | Nodo Físico Base `srv` (FQDN: `srv.adso.cpic`) |
| **Puntos de Vista Evaluados** | Físico, Lógico/Hipervisión, Red, Seguridad/Gestión |

### 1.1. Control de Revisiones

| Versión | Fecha | Autor | Descripción del Cambio |
| :--- | :--- | :--- | :--- |
| 1.0.0 | 2026-11-26 | `@docs` | Especificación de la arquitectura global del sistema conforme al estándar IEEE 42010 con vistas física, lógica, de red, seguridad y registros de decisiones arquitectónicas (ADR). |

---

## 2. Declaración de Conformidad con IEEE 42010

El presente documento cumple con las directrices de la norma **ISO/IEC/IEEE 42010:2022**, estableciendo un marco conceptual riguroso compuesto por:
1. Identificación formal de los **Interesados (Stakeholders)** y sus **Preocupaciones (Concerns)**.
2. Definición explícita de los **Puntos de Vista Arquitectónicos (Viewpoints)**.
3. Elaboración de las **Vistas Arquitectónicas (Views)** correspondientes, soportadas por modelos visuales estructurados bajo especificación **Mermaid**.
4. Registro formal de **Decisiones de Arquitectura (Architecture Decision Records - ADR)** y justificación de compromisos (*trade-offs*).

---

## 3. Stakeholders y Preocupaciones del Sistema (Concerns)

```mermaid
mindmap
  root((Nodo Base srv))
    Stakeholders
      Administrador de Infraestructura
      Arquitecto de Red y Seguridad
      Desarrollador / DevOps
      Auditor de Calidad y TI
    Preocupaciones Clave
      Rendimiento I/O y Computo
      Aislamiento de Red L2/L3
      Disponibilidad y Resiliencia
      Simplicidad Operativa Standalone
      Seguridad Perimetral y de Acceso
```

### Matriz de Mapeo: Stakeholders vs. Concerns

| Interesado (Stakeholder) | Rol y Responsabilidad | Preocupaciones Principales (Concerns) | Vista Asociada |
| :--- | :--- | :--- | :--- |
| **Administrador de Infraestructura** | Provisión de hardware, almacenamiento, ciclo de vida del hipervisor y mantenimiento. | Capacidad de almacenamiento, integridad de discos físicos, utilización de CPU/RAM y estabilidad del kernel. | Vista Física, Vista Lógica |
| **Arquitecto de Red y Seguridad** | Diseño de direccionamiento IP, conmutación L2, segmentación y control de acceso. | Direccionamiento estático `/23`, conmutación por puente `vmbr0`, segmentación VLAN y puertos expuestos. | Vista de Red, Vista de Seguridad |
| **Ingeniero DevOps / Cargas** | Despliegue de máquinas virtuales (KVM) y contenedores ligeros (LXC). | Aislamiento entre tenants, aprovisionamiento rápido, rendimiento de red virtual y almacenamiento de plantillas. | Vista Lógica, Vista de Red |
| **Auditor de TI** | Verificación de estándares normativos, trazabilidad y cumplimiento de licenciamiento. | Cumplimiento de estándares ISO/IEC/IEEE, políticas de soporte y registro de eventos. | Vistas Globales, ADRs |

---

## 4. Vista Física e Inventario de Hardware (Physical View)

La vista física describe la infraestructura computacional bare-metal del servidor `srv`, incluyendo la distribución de buses, almacenamiento en bloque y controladores de interfaz de red.

### 4.1. Ficha de Inventario Físico

* **Chasis / Factor de Forma:** Servidor en rack empresarial de alta densidad.
* **Procesador (CPU):** Arquitectura x86_64 multinúcleo con soporte de extensiones de virtualización asistida por hardware (Intel VT-x / AMD-V) y soporte de paginación anidada (EPT/NPT).
* **Subsistema de Almacenamiento en Bloque:**
  * **Unidad 0 (`/dev/sda`):** HDD Enterprise de 1 TB, modelo `MM1000GFJTE`, 7200 RPM, interfaz SATA/SAS 6.0 Gbps. Asignado al sistema operativo base Proxmox VE con sistema de archivos `ext4`.
  * **Unidad 1 (`/dev/sdb`):** HDD Enterprise de 1 TB, modelo `MM1000GFJTE`, 7200 RPM, interfaz SATA/SAS 6.0 Gbps. Unidad secundaria reservada para almacenamiento dedicado de datos, backups locales o futuro pool de volumen.
* **Subsistema de Comunicaciones Físicas:**
  * **Interfaz:** `nic1`
  * **Dirección MAC:** `5c:ba:2c:47:a8:a9`
  * **Controlador / Chipset:** Intel Ethernet Controller Family (driver de kernel: `i40e`).
  * **Capacidad de Enlace:** Interfaces de alta velocidad (10/40 GbE) con soporte de descarga de suma de comprobación (*checksum offloading*), segmentación TSO y tramas Jumbo (MTU configurable hasta 9000).

### 4.2. Diagrama de Arquitectura Física y Buses de Hardware

```mermaid
graph TD
    subgraph ServidorFisico ["Servidor Bare-Metal: srv (srv.adso.cpic)"]
        subgraph Computo ["Cómputo Central"]
            CPU["Procesador x86_64<br/>(Virtualización Intel VT-x / AMD-V)"]
            RAM["Memoria Principal RAM<br/>(DDR4 ECC Enterprise)"]
            PCH["Chipset / Controladora Central (PCH)"]
            CPU <--> RAM
            CPU <--> PCH
        end

        subgraph Almacenamiento ["Almacenamiento Físico Enterprise"]
            SATA_SAS["Controlador SATA/SAS (6 Gbps)"]
            PCH <-->|Bus DMI / PCIe| SATA_SAS
            
            SDA["/dev/sda (1 TB HDD Enterprise)<br/>Modelo: MM1000GFJTE<br/>Particiones SO: ext4 / PVE System"]
            SDB["/dev/sdb (1 TB HDD Enterprise)<br/>Modelo: MM1000GFJTE<br/>Almacenamiento Secundario / Datos"]
            
            SATA_SAS -->|Canal 0| SDA
            SATA_SAS -->|Canal 1| SDB
        end

        subgraph Conectividad ["Comunicaciones y Red Física"]
            NIC_INTEL["Controlador de Red Intel Enterprise<br/>Driver Kernel: i40e"]
            PCH <-->|Bus PCIe| NIC_INTEL
            
            PORT1["Puerto Físico: nic1<br/>MAC: 5c:ba:2c:47:a8:a9<br/>10/40 GbE Capable"]
            NIC_INTEL --- PORT1
        end
    end

    SW_RACK["Switch de Datacenter / Núcleo de Distribución"]
    PORT1 <-->|Cable UTP/Fibra Ethernet| SW_RACK
```

---

## 5. Vista Lógica y de Hipervisión (Logical View)

La vista lógica descompone las capas de software, subsistemas del kernel y demonios de control que integran la plataforma de virtualización Proxmox VE 8.2.2 sobre Debian 12 Bookworm.

### 5.1. Componentes del Plano de Control y Ejecución

1. **Kernel Linux PVE Enterprise (6.8.x):** Núcleo optimizado con parches de virtualización, soporte KVM integrado, planificador de E/S ajustado y módulos de red virtual.
2. **Capa de Hipervisión Dual:**
   * **QEMU-KVM (`qm`):** Hipervisor de virtualización completa asistida por hardware. Ejecuta sistemas operativos invitados heterogéneos (Linux, Windows, BSD) con emulación de hardware de alto rendimiento (`virtio-blk`, `virtio-net`, `virtio-scsi`).
   * **LXC Containers (`pct`):** Virtualización ligera a nivel de sistema operativo que comparte el kernel del host mediante cgroups y namespaces, ofreciendo densidad de cómputo máxima y latencia casi nula.
3. **Gestor de Configuración y Clúster (`pve-cluster` / `pmxcfs`):** Sistema de archivos virtual basado en FUSE montado en `/etc/pve/`. Provee una base de datos SQLite en memoria replicada para archivos de configuración (`qemu-server`, `lxc`, `firewall`, `storage.cfg`).
4. **Demonios de Administración y API REST:**
   * `pveproxy`: Servidor web proxy inverso basado en eventos (HTTPS, puerto 8006) que gestiona sesiones TLS, compresión y WebSocket para terminales NoVNC y xterm.js.
   * `pvedaemon`: Demonio principal de la API REST que ejecuta tareas privilegiadas de administración de VMs, almacenamiento y red.
   * `pvestatd`: Demonio de recolección de telemetría y métricas en bases de datos RRD (Round-Robin Database).
5. **Capa de Almacenamiento Lógico PVE:**
   * `local` (Directory Storage en `/var/lib/vz` sobre `ext4`): Destinado a imágenes ISO, plantillas de contenedores (`vztmpl`) y backups (`vzdump`).
   * `local-lvm` (LVM-Thin Pool): Destinado a discos virtuales raw para máquinas virtuales y volúmenes raíz de contenedores LXC.

### 5.2. Diagrama de Capas de Software y Demonios PVE

```mermaid
graph TD
    subgraph EspacioUsuario ["Espacio de Usuario (User Space)"]
        subgraph Clientes ["Interfaces de Acceso y Gestión"]
            GUI["Navegador Web (HTTPS 8006)"]
            CLI["Consola CLI (pvesh, qm, pct)"]
            API_CLI["Automatización / REST API"]
        end

        subgraph DemoniosPVE ["Demonios del Plano de Control PVE"]
            PVEPROXY["pveproxy (Servidor Web TLS / Reverse Proxy)"]
            PVEDAEMON["pvedaemon (PVE REST API Engine)"]
            PVESTATD["pvestatd (Monitor de Recursos y RRD)"]
            PMXCFS["pmxcfs (/etc/pve/ FUSE File System)"]
        end

        GUI <-->|TLS 8006| PVEPROXY
        API_CLI <-->|REST API| PVEPROXY
        CLI <--> PVEDAEMON
        PVEPROXY <--> PVEDAEMON
        PVEDAEMON <--> PMXCFS
        PVESTATD --> PMXCFS
    end

    subgraph CargasDeTrabajo ["Cargas de Trabajo Virtualizadas"]
        VM1["Máquina Virtual KVM<br/>(QEMU Full Virtualization)"]
        CT1["Contenedor LXC<br/>(Linux Container OS-Level)"]
    end

    subgraph KernelPVE ["Kernel Space: Debian 12 Bookworm (Linux 6.8 Enterprise PVE)"]
        KVM_MOD["Módulo KVM (kvm_intel / kvm_amd)"]
        LXC_SUBSYS["Namespaces, cgroups v2, Seccomp"]
        NET_SUBSYS["Linux Bridge (bridge.ko), Open vSwitch"]
        FS_SUBSYS["ext4, LVM, Device Mapper"]
    end

    subgraph HardwareLayer ["Hardware Bare-Metal"]
        HW_CPU["CPU (Intel VT-x)"]
        HW_NIC["NIC nic1 (i40e)"]
        HW_DSK["HDD /dev/sda & /dev/sdb"]
    end

    PVEDAEMON -->|qm create / start| VM1
    PVEDAEMON -->|pct create / start| CT1
    VM1 --> KVM_MOD
    CT1 --> LXC_SUBSYS
    KVM_MOD --> HW_CPU
    LXC_SUBSYS --> HW_CPU
    NET_SUBSYS --> HW_NIC
    FS_SUBSYS --> HW_DSK
```

---

## 6. Vista de Red y Conectividad (Network View)

La vista de red detalla el modelo de conmutación virtual, la arquitectura de direccionamiento IPv4 y la integración de las interfaces de los huéspedes mediante puentes Linux nativos.

### 6.1. Especificación del Direccionamiento L3

* **Prefijo de Red:** `10.2.0.0/23`
* **Máscara de Subred:** `255.255.254.0`
* **Rango de Direcciones de Hosts:** `10.2.0.1` a `10.2.1.254` (510 direcciones útiles).
* **Dirección IP del Nodo `srv`:** `10.2.0.208`
* **Puerta de Enlace Predeterminada (Gateway):** `10.2.0.1`
* **Servidor de Nombres de Dominio (DNS):** `190.90.90.90`

### 6.2. Conmutador Virtual Nativo (`vmbr0`)
Proxmox VE implementa un conmutador virtual de capa 2 basado en el controlador de puente de Linux (`bridge`).
* **Nombre del Puente:** `vmbr0`
* **Puerto Físico Asociado (*Bridge Port*):** `nic1`
* **VLAN Awareness:** Habilitado para permitir paso de tramas 802.1Q etiquetadas directamente hacia interfaces virtuales de VMs y contenedores.
* **Interfaces Virtuales de Huéspedes:**
  * Máquinas Virtuales: interfaces tipo `tap<VMID>i<Index>` conectadas a `vmbr0`.
  * Contenedores LXC: pares de interfaces virtuales Ethernet `veth<CTID>i<Index>` conectadas a `vmbr0`.

### 6.3. Configuración Declarativa Canónica (`/etc/network/interfaces`)

```text
auto lo
iface lo inet loopback

iface nic1 inet manual
# Interfaz fisica Intel i40e (MAC: 5c:ba:2c:47:a8:a9)

auto vmbr0
iface vmbr0 inet static
	address 10.2.0.208/23
	gateway 10.2.0.1
	bridge-ports nic1
	bridge-stp off
	bridge-fd 0
	bridge-vlan-aware yes
	bridge-vids 2-4094
# Puente virtual principal de gestion y trafico de cargas
```

### 6.4. Diagrama de Topología y Conmutación de Red

```mermaid
flowchart TD
    subgraph RedExterna ["Red de Datacenter (Subred 10.2.0.0/23)"]
        GW["Puerta de Enlace (Gateway)<br/>IP: 10.2.0.1"]
        DNS["Servidor DNS Primario<br/>IP: 190.90.90.90"]
        SwitchCore["Switch Físico L2/L3"]
        GW <--> SwitchCore
        DNS <--> SwitchCore
    end

    subgraph NodoSRV ["Nodo Físico: srv (10.2.0.208/23)"]
        subgraph CapaFisica ["Capa Física de Red (L1)"]
            NIC1["Puerto Físico nic1<br/>MAC: 5c:ba:2c:47:a8:a9<br/>Driver: i40e (Intel)"]
        end

        subgraph CapaPuente ["Capa de Conmutación Virtual L2 (Linux Bridge)"]
            VMBR0["Linux Bridge: vmbr0<br/>IP de Gestión: 10.2.0.208/23<br/>VLAN-Aware: Habilitado (802.1Q)"]
            NIC1 --- VMBR0
        end

        subgraph CapaInterfacesVirtuales ["Interfaces Virtuales de Huéspedes"]
            TAP0["tap100i0 (vNIC VM 100)"]
            TAP1["tap101i0 (vNIC VM 101)"]
            VETH0["veth200i0 (vEth CT 200)"]
            VMBR0 --- TAP0
            VMBR0 --- TAP1
            VMBR0 --- VETH0
        end

        subgraph CargasInvitadas ["Huéspedes Virtualizados"]
            VM100["VM 100: KVM Guest<br/>IP: 10.2.0.x / VLAN Trunk"]
            VM101["VM 101: KVM Guest<br/>IP: 10.2.0.y"]
            CT200["CT 200: LXC Container<br/>IP: 10.2.0.z"]
            TAP0 --- VM100
            TAP1 --- VM101
            VETH0 --- CT200
        end
    end

    SwitchCore <-->|Enlace Troncal Ethernet| NIC1
```

---

## 7. Vista de Seguridad y Gestión (Security View)

La vista de seguridad delimita los perímetros de acceso, el modelo de privilegios y los puertos de escucha expuestos por el nodo `srv`.

### 7.1. Matriz de Puertos y Servicios de Red

| Puerto / Protocolo | Servicio | Demonio | Propósito y Función | Ámbito de Exposición |
| :--- | :--- | :--- | :--- | :--- |
| `8006/tcp` | HTTPS Web GUI / REST API | `pveproxy` | Consola de administración gráfica y endpoints API para automatización. | Red de Gestión (`10.2.0.0/23`) |
| `22/tcp` | Secure Shell (SSH) | `sshd` | Acceso a terminal administrativa remota para tareas de bajo nivel y automatización. | Red de Gestión (`10.2.0.0/23`) |
| `111/tcp,udp` | RPC Portmapper | `rpcbind` | Comunicación de llamadas a procedimientos remotos (usado para almacenamiento NFS si aplica). | Localhost / Red Interna |
| `3128/tcp` | SPICE Proxy | `spiceproxy` | Proxy de visualización de consola SPICE de alto rendimiento para VMs. | Red de Gestión (`10.2.0.0/23`) |

### 7.2. Modelo de Autenticación y Autorización
* **Realm PAM (`Linux PAM standard authentication`):** Utilizado para la cuenta `root` del sistema y cuentas del sistema operativo.
* **Realm PVE (`Proxmox VE authentication server`):** Directorio de usuarios interno administrado en `/etc/pve/user.cfg` con soporte para autenticación de dos factores (TOTP, WebAuthn/FIDO2).
* **Control de Acceso Basado en Roles (RBAC):** Asignación granular de permisos (`Administrator`, `PVEVMAdmin`, `PVEDatastoreAdmin`, `PVEAuditor`).
* **Tokens de API (`PVEAPIToken`):** Identificadores criptográficos para pipelines de integración continua y scripts de automatización sin exponer credenciales interactivas.

### 7.3. Diagrama de Seguridad Perimetral y Control de Acceso

```mermaid
flowchart LR
    subgraph RedGestion ["Zona de Gestión (10.2.0.0/23)"]
        AdminStation["Estación de Trabajo de Administración"]
    end

    subgraph PerimetroSeguridad ["Perímetro de Seguridad del Nodo srv"]
        FW_PVE["Firewall Proxmox VE (iptables / nftables)"]
        
        subgraph ServiciosExpuestos ["Servicios de Escucha Autorizados"]
            PORT_8006["8006/tcp: pveproxy (HTTPS TLS)"]
            PORT_22["22/tcp: OpenSSH Server"]
        end

        subgraph CapaAutenticacion ["Capa de Autenticación y Control"]
            AUTH_PAM["Linux PAM Realm (root)"]
            AUTH_2FA["Segundo Factor (TOTP / FIDO2)"]
            RBAC["Motor de Permisos RBAC"]
        end

        subgraph NucleoGestion ["Núcleo de Gestión"]
            API["API REST pvedaemon"]
            FS_PVE["pmxcfs (/etc/pve/)"]
        end
    end

    AdminStation -->|HTTPS 8006| FW_PVE
    AdminStation -->|SSH 22| FW_PVE
    FW_PVE --> PORT_8006
    FW_PVE --> PORT_22
    PORT_8006 --> AUTH_PAM
    PORT_8006 --> AUTH_2FA
    AUTH_PAM --> RBAC
    AUTH_2FA --> RBAC
    RBAC --> API
    API --> FS_PVE
```

---

## 8. Registro de Decisiones de Arquitectura (ADR)

Bajo el estándar IEEE 42010, se formalizan las decisiones estructurales que determinan el diseño del sistema:

### ADR-01: Selección del Sistema de Archivos `ext4` para el Sistema Operativo
* **Estado:** Aprobado.
* **Contexto:** El servidor `srv` cuenta con dos discos mecánicos HDD Enterprise de 1 TB (`MM1000GFJTE`). Se evaluó la implementación de ZFS en espejo (RAID1) frente a `ext4` tradicional sobre LVM.
* **Decisión:** Seleccionar `ext4` sobre `/dev/sda` para la partición raíz del sistema operativo.
* **Justificación:** ZFS en discos magnéticos con cargas transaccionales concurrentes genera una sobrecarga elevada de operaciones de E/S por segundo (IOPS), además de exigir al menos 1 GB de RAM por cada 1 TB de almacenamiento para la memoria de caché ARC. Al tratarse de un nodo base de virtualización, el particionado `ext4` minimiza la latencia de disco, reserva la memoria RAM íntegra para las máquinas virtuales invitadas y permite utilizar `/dev/sdb` como almacenamiento independiente desacoplado.

### ADR-02: Supresión de Demonios de HA y Quórum en Modo Standalone
* **Estado:** Aprobado.
* **Contexto:** Proxmox VE activa de forma predeterminada los servicios de clúster `corosync`, `pve-ha-crm` y `pve-ha-lrm`.
* **Decisión:** Desactivar explícitamente `corosync`, `pve-ha-crm` y `pve-ha-lrm` durante la post-instalación.
* **Justificación:** En una topología de un solo nodo (*single-node / standalone*), no existe ningún nodo par con el cual establecer quórum. Mantener activos los demonios de HA provoca llamadas periódicas de sincronización innecesarias, escrituras redundantes en disco y el riesgo de que el clúster entre en modo de solo lectura si Corosync reporta pérdida de quórum.

### ADR-03: Esquema de Red Plano `/23` con Linux Bridge Conmutable
* **Estado:** Aprobado.
* **Contexto:** Se requiere brindar conectividad a hipervisores, almacenamiento y cargas de trabajo sin complejidad excesiva de enrutamiento interno.
* **Decisión:** Asignar la subred `10.2.0.0/23` vinculando la tarjeta física `nic1` al puente conmutable `vmbr0` con soporte VLAN-aware habilitado.
* **Justificación:** El prefijo `/23` proporciona una capacidad de 510 direcciones de red, unificando la conectividad de gestión (`10.2.0.208`) con la capacidad de conectar máquinas virtuales directamente al segmento de red o aislar tráfico mediante etiquetado IEEE 802.1Q en el mismo puente virtual.

---

## 9. Referencias Normativas

* **ISO/IEC/IEEE 42010:2022:** *Systems and software engineering — Architecture description*.
* **IEEE Std 42010-2011:** *IEEE Systems and software engineering — Architecture description*.
* **Proxmox Server Solutions GmbH:** *Proxmox VE 8.2 Architecture and Virtualization Reference*.
