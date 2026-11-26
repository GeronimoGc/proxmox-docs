# AGENTS.md — Protocolo Operativo y Arquitectura de Agentes
**Repositorio:** `documentacion-proxmox`  
**Ubicación:** `/home/geronimogc/dev/documentacion-proxmox`  
**Directriz Principal:** Ejecución técnica de alto impacto, cero relleno, precisión operativa y trazabilidad estricta.

---

## 1. Snapshot y Propósito del Repositorio

Repositorio centralizado para la ingeniería, especificación y administración técnica de infraestructura virtualizada basada en **Proxmox Virtual Environment (PVE)**.

### Infraestructura Físico-Lógica de Referencia (Nodo Base)
- **Nodo Activo:** `srv` (FQDN: `srv.adso.cpic`).
- **PVE Version:** Proxmox Virtual Environment 8.2.2 (Debian 12 Bookworm, Kernel PVE).
- **Consola Web GUI:** `https://10.2.0.208:8006/`
- **Red de Gestión:** IP `10.2.0.208/23`, Gateway `10.2.0.1`, DNS `190.90.90.90`.
- **Interfaz de Red (NIC):** `nic1` (`5c:ba:2c:47:a8:a9`, driver `i40e` / Intel Enterprise).
- **Almacenamiento Físico:** 2x HDD Enterprise 1 TB (`MM1000GFJTE`: `/dev/sda` y `/dev/sdb`), particionamiento SO en `/dev/sda` (`ext4`).
- **Post-Install:** Proxmox VE Helper-Scripts (repositorios `deb822`, cambio a `pve-no-subscription`, ajuste Corosync).

### Alcance Técnico
- **Cómputo:** Clusters multi-nodo PVE, máquinas virtuales KVM (`qm`), contenedores LXC (`pct`).
- **Almacenamiento:** ZFS (pools locales, réplicas, zfs-over-iscsi), Ceph (HCI: OSD, MON, MGR, Pools RBD y CephFS), NFS, iSCSI, Proxmox Backup Server (PBS).
- **Networking:** Linux Bridge nativo, VLAN tagging (802.1Q), Bonds (LACP 802.3ad), SDN (Software-Defined Networking: EVPN, VXLAN, Zonas).
- **Alta Disponibilidad y Resiliencia:** PVE HA Manager, Quorum (Corosync), Fencing / watchdog, políticas de backup programado y snapshotting.
- **Marco Normativo:** Toda documentación técnica debe regirse por **ISO/IEC/IEEE 29148 / IEEE 830** (especificación de requerimientos) e **IEEE 42010** (arquitectura de sistemas y vistas técnicas).

---

## 2. Estructura Canónica del Repositorio

Toda interacción con el sistema de archivos debe respetar estrictamente esta jerarquía:

```
/home/geronimogc/dev/documentacion-proxmox/
├── AGENTS.md               # Este archivo: directivas y contratos de subagentes
├── docs/                   # ÚNICA ubicación autorizada para documentación técnica (.md)
│   ├── img/                # Evidencias visuales (capturas, diagramas exportados, renders 3D)
│   ├── videos/             # Grabaciones de terminal, demos operativas y walkthroughs
│   └── architecture/       # Vistas arquitectónicas IEEE 42010 con Mermaid
├── scripts/                # Scripts de automatización, APIs y provisionamiento
└── assets/                 # Insumos multimedia en bruto sin procesar
    └── img/                # Secuencia fotográfica de instalación física (1.jpeg a 30.jpeg)
        └── este no/        # ⚠️ DESCARTADO: Capturas erróneas/obsoletas (PROHIBIDO referenciar en docs)
```

---

## 3. Matriz de Roles y Protocolo de Orquestación

### Flujo de Orquestación

```mermaid
flowchart TD
    User([Usuario / Operador]) -->|Instrucción / Tarea| Orquestador[@orquestador]
    
    Orquestador -->|Planificación y WBS| TaskSplit{Descomposición}
    
    TaskSplit -->|Documentación IEEE & Mermaid| Docs[@docs]
    TaskSplit -->|Capturas / Grabación| Media[@media]
    TaskSplit -->|Scripts / PVE API / CLI| Backend[@backend]
    TaskSplit -->|Renders 3D / Racks / Topología| Blender[@blender3d]
    TaskSplit -->|Portal Web / Visualizador| Frontend[@frontend]
    
    Docs -->|Markdown en /docs/| RepoDocs[docs/]
    Media -->|Archivos en /docs/img/ y /docs/videos/| RepoMedia[docs/img/ & docs/videos/]
    Backend -->|Scripts validados bash -n| RepoScripts[scripts/]
    Blender -->|Exportación de vistas 3D| RepoMedia
    Frontend -->|Despliegue / Visualización| WebOut[Docs Viewer]
    
    Docs & Media & Backend & Blender & Frontend -->|Consolidación| Orquestador
    Orquestador -->|Reporte Verificado| User
```

### Contratos Operativos de Subagentes

| Subagente | Dominio y Responsabilidad | Restricciones y Entregables |
| :--- | :--- | :--- |
| **`@orquestador`** | Planificación, partición de requerimientos (WBS), delegación y aseguramiento de calidad final. | No escribe código ni documentos directamente salvo coordinación. Valida antes de responder al usuario. |
| **`@docs`** | Autoría de documentación técnica normativa (guías, especificaciones, bitácoras de cambios). | **Estrictamente en `/docs/`**. Aplica **ISO/IEC/IEEE 29148** e **IEEE 42010**. Bloques **Mermaid** obligatorios para flujos y topologías. |
| **`@media`** | Generación de evidencia visual (capturas de dashboards PVE, grabaciones de procesos). | Ubicación obligatoria en `/docs/img/` o `/docs/videos/`. Usa Playwright MCP para web PVE o CLI (`scrot`, `ffmpeg`). |
| **`@backend`** | Automatización, scripts CLI (`qm`, `pct`, `pvesh`, `pveam`, `zpool`, `ceph`) y playbooks. | Ubicación en `/scripts/`. Validación sintáctica obligatoria previa (`bash -n`, `python -m py_compile`). |
| **`@blender3d`** | Modelado 3D de infraestructura física (servidores rack, cableado, datacenter) vía Blender MCP. | Exporta renders a `/docs/img/` para complementar vistas de arquitectura física IEEE 42010. |
| **`@frontend`** | Mantenimiento o integración de visores estáticos de documentación o dashboards si se requiere. | Código desacoplado, compatible con despliegues web estáticos en Apache/Nginx. |

---

## 4. Protocolo de Conexión y Seguridad en Infraestructura

### 4.1. Acceso al VPS (`elingejose.com`)
- **Comando de acceso:**
  ```bash
  ssh vps-jose "<comando>"
  ```
- **Parámetros configurados:**
  - Alias SSH: `vps-jose` (declarado en `~/.ssh/config`).
  - Usuario: `ggc`.
  - Autenticación: Llave SSH sin contraseña.
  - Privilegios: `sudo` configurado sin contraseña (`NOPASSWD`).
  - Servidor Web: Apache2 nativo (`/etc/apache2/sites-available/`).
  - Directorio Web: `/var/www/` con permisos y grupo `ggc:www-data`.

### 4.2. Entornos Proxmox VE — Reglas Anti-Destrucción (Fail-Safe)
Queda **TERMINANTEMENTE PROHIBIDO** ejecutar comandos destructivos o que interrumpan servicios sin confirmación explícita del usuario y comprobación de estado previa.

```mermaid
stateDiagram-v2
    [*] --> Diagnostico: Solicitud de Operación Crítica
    Diagnostico --> Verificacion: Inspección de Estado (qm status / zpool status)
    Verificacion --> BackupCheck: Confirmar Respaldo en PBS / Local
    BackupCheck --> ConfirmacionUsuario: Solicitar Aprobación Explícita
    ConfirmacionUsuario --> Abortado: Rechazo / Sin Respuesta
    ConfirmacionUsuario --> EjecucionSegura: Confirmado con ID Exacto
    EjecucionSegura --> ValidacionPost: Verificación Post-Cambio
    ValidacionPost --> [*]
```

#### Comandos con Restricción Crítica
1. **Destrucción de Cómputo:**
   - `qm destroy <vmid>` / `qm stop <vmid> --skiplock 1`
   - `pct destroy <ctid>` / `pct stop <ctid> --force`
2. **Destrucción de Almacenamiento:**
   - `zpool destroy <pool>`
   - `zfs destroy -r <dataset>`
   - `pveceph pool destroy <pool>` / `ceph osd purge <id>`
   - `rm -rf` en puntos de montaje compartidos (`/mnt/pve/*`, `/mnt/pbs/*`).
3. **Protocolo Obligatorio Pre-Acción:**
   - **Comprobación:** Obtener estado previo con `pvesh get ...`, `qm status <vmid>`, `pct status <ctid>`, o `zpool list`.
   - **Respaldos:** Verificar la existencia de al menos un snapshot o backup en PBS (`proxmox-backup-client snapshot list`).
   - **Validación Explícita:** El agente debe detallar el recurso afectado (ID, nombre, disco) y esperar orden directa antes de invocar la acción.

---

## 5. Verificación y Control de Calidad (QA)

Antes de dar por concluida cualquier tarea, los subagentes deben verificar los siguientes puntos:

### A. Documentación Técnica (`@docs`)
- [ ] Ubicada exclusivamente dentro de `/docs/`.
- [ ] Estructura alineada con estándares IEEE (identificación unívoca de requisitos y vistas de arquitectura).
- [ ] Todos los diagramas Mermaid renderizan sin errores de sintaxis (`graph`, `flowchart`, `sequenceDiagram`, `stateDiagram-v2`).
- [ ] Referencias relativas a imágenes (`docs/img/...`) y videos (`docs/videos/...`) válidas y existentes.

### B. Scripts y Automatización (`@backend`)
- [ ] Validación sintáctica en frío obligatoria:
  ```bash
  # Para scripts Bash:
  bash -n scripts/nombre_script.sh
  
  # Para scripts Python:
  python3 -m py_compile scripts/nombre_script.py
  ```
- [ ] Scripts Bash deben incluir cabecera de manejo de errores robusto:
  ```bash
  #!/usr/bin/env bash
  set -euo pipefail
  IFS=$'\n\t'
  ```
- [ ] Parámetros destructivos deben admitir `--dry-run` o confirmación por flag.

### C. Recursos Multimedia (`@media` y `@blender3d`)
- [ ] Imágenes procesadas y optimizadas en `/docs/img/` (formatos WebP, PNG o JPEG limpios).
- [ ] Nomenclatura descriptiva (ejemplo: `pve-install-03-network-config.jpeg`, `pve-cluster-corosync-topology.png`, nunca `WhatsApp Image...` ni números sueltos).
- [ ] Procesamiento de insumos: Insumos de `assets/img/` (`1.jpeg` a `30.jpeg`) se curan hacia `/docs/img/`.
- [ ] **Prohibición Estricta:** Ningún documento puede enlazar o utilizar imágenes de `assets/img/este no/` (registros de configuración descartada).
