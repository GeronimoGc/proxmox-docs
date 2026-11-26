# AGENTS.md — Guía y Protocolo Operativo del Proyecto

**Repositorio:** `proxmox-docs`  
**Directriz Principal:** Documentación sencilla, amigable y comprensible para cualquier persona (incluso sin conocimientos avanzados de sistemas operativos). Cero tecnicismos innecesarios, sin marcos normativos ni normas IEEE, sin diagramas complejos.

---

## 1. Propósito del Proyecto
Crear y mantener una guía práctica, visual y muy fácil de entender sobre cómo instalar y configurar **Proxmox Virtual Environment (PVE)** desde cero.

### Enfoque de la Documentación
- **Lenguaje Claro y Cercano:** Explicar las cosas paso a paso, como si le estuvieras enseñando a un amigo que instala un servidor por primera vez.
- **Ejemplos Universales:** Cuando se muestren datos específicos (como la IP `10.2.0.208` o el disco `/dev/sda` de las fotos), aclarar siempre que son datos de ejemplo y cómo adaptarlos a cualquier red hogareña o de oficina (como `192.168.1.x`).
- **Sin Normas ni Relleno:** Queda prohibido usar estándares formales (como IEEE 830, ISO/IEC/IEEE 29148, IEEE 42010), matrices complejas de requisitos o códigos burocráticos.
- **Sin Diagramas Complejos:** No agregar diagramas de flujo pesados ni Mermaid. Enfocarse en capturas de pantalla reales, explicaciones directas, consejos prácticos y cuadros de advertencia sencillos.

---

## 2. Estructura del Repositorio

```
/home/geronimogc/dev/documentacion-proxmox/
├── AGENTS.md               # Este archivo de reglas operativas
├── index.html              # Portada amigable con botón para iniciar
├── instalacion.html        # Guía paso a paso de la instalación con fotos
├── post-instalacion.html   # Primeros pasos después de instalar (actualizar y dejar listo)
├── conceptos.html          # Conceptos básicos explicados fácil (VM vs Contenedor, etc.)
├── css/                    # Estilos visuales limpios, modernos y legibles
├── js/                     # Scripts sencillos (modo oscuro, zoom de fotos, copiar comandos)
├── docs/                   # Respaldo en Markdown simple y directo
│   └── img/                # Fotos organizadas y nombradas de forma clara
└── assets/                 # Insumos y fotos originales en bruto
    └── img/                # Fotos tomadas durante la instalación física
        └── este no/        # Fotos descartadas (no usar en las guías)
```

---

## 3. Roles de los Subagentes

- **`@orquestador`:** Coordina las tareas, revisa que todo sea claro, sencillo y funcional, y verifica la integración final.
- **`@docs`:** Escribe los textos de las guías en un tono amigable, didáctico y universal (sin tecnicismos pesados ni normas).
- **`@frontend`:** Mantiene las páginas HTML, CSS y JS con un diseño limpio, moderno, con zoom en las fotos, adaptable a móviles y fácil de leer.
- **`@media`:** Organiza y optimiza las imágenes de la carpeta `assets/img/` a `docs/img/`.
- **`@backend`:** Administra el repositorio Git, despliegues y scripts de automatización.

---

## 4. Reglas Clave para las Guías

1. **Paso de la USB:** Indicar con claridad que la creación de la USB booteable está omitida temporalmente por falta de fotos, y que muy pronto se agregará.
2. **Uso de Fotos:** Cada paso debe incluir su captura de pantalla real (`docs/img/...`) para que el usuario no se pierda.
3. **Estructura de cada Paso:**
   - **¿Qué ves en pantalla?** (Descripción breve de lo que muestra el instalador).
   - **¿Qué debes hacer?** (Instrucción exacta: qué botón presionar o qué escribir).
   - **¿Qué significa?** (Explicación para principiantes en pocas palabras).
   - **Consejo o Ejemplo universal** (Ejemplo para su red casera o de oficina).
4. **Seguridad:** Enfatizar que durante la instalación se borrará el disco elegido, por lo que se debe elegir con cuidado.

---

## 5. Control de Calidad Rápido

Antes de publicar o hacer push:
- [ ] ¿El texto es fácil de entender para alguien sin experiencia técnica?
- [ ] ¿No contiene referencias a normas IEEE ni diagramas Mermaid innecesarios?
- [ ] ¿Todas las imágenes cargan correctamente al hacer clic y se ven nítidas?
- [ ] ¿Los botones de navegación funcionan entre todas las páginas?
