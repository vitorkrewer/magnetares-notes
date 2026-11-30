# Exportación, Nube, Respaldo y Seguridad

Magnetares Notes te entrega el control total sobre tus datos: desde publicar documentos formateados hasta sincronizar de forma segura entre dispositivos.

## 1. Exportación de Documentos (PDF, DOCX, Markdown y HTML)

Exporta cualquier nota desde la barra superior o el menú de exportación:

| Formato | Ideal para | Características Clave |
| :--- | :--- | :--- |
| **PDF** | Trabajos académicos, apuntes e impresión | Tipografía limpia, fórmulas KaTeX, diagramas Mermaid y márgenes opcionales estilo académico/ABNT. |
| **DOCX (Word)** | Colaboración y entregas institucionales | Encabezados, listas, tablas y párrafos totalmente editables. |
| **Markdown (`.md`)** | Repositorios Git, blogs estáticos y portabilidad | Texto plano estándar sin dependencia de formatos propietarios. |
| **HTML** | Publicación web y lectura independiente | Documento HTML autocontenido. |

## 2. Sincronización Opcional en la Nube (Turso LibSQL)

Por defecto, Magnetares Notes funciona **100% sin conexión**. Si deseas sincronizar tus notas entre varias computadoras, puedes conectar tu propia base de datos **Turso LibSQL**:

1. Abre **Configuración → Sincronización en la Nube**.
2. Introduce tu **Database URL** (`libsql://...`) y tu **Auth Token** de Turso.
3. Prueba la conexión y activa la sincronización.

> [!IMPORTANT]
> **Resolución de Conflictos:** Si la misma nota se editó sin conexión en dos equipos distintos, Magnetares detecta la divergencia y abre el **Diálogo de Conflictos** para comparar ambas versiones y elegir cuál conservar, sin sobrescribir tu trabajo en silencio.

## 3. Copias de Seguridad Locales y Portabilidad

Mantén respaldos periódicos de tu base de conocimiento:

- **Respaldo en un Clic:** Exporta una instantánea completa de tu base SQLite desde **Configuración → Respaldo y Restauración**.
- **Modo Portátil:** Copia toda tu carpeta portátil (incluido `magnetares.db`) a un pendrive cifrado o disco externo.

## 4. Endurecimiento de Seguridad (v2.2.0)

La versión **v2.2.0** incorpora una revisión dedicada de seguridad en la aplicación de escritorio y en el portal de documentación:

- **Renderizado KaTeX Endurecido:** Todas las fórmulas en el editor, bloques desplegables y exportaciones HTML aplican `trust: false`, `strict: "ignore"` y `maxExpand: 1000`, bloqueando cargas HTML inseguras y ataques DoS por expansión de macros.
- **Validación Estricta de URLs Externas:** Todos los enlaces externos abiertos desde la aplicación permiten únicamente los protocolos `http:` y `https:`, bloqueando `javascript:`, `file:` y esquemas arbitrarios del sistema.
- **Apertura Segura de Ventanas:** Las pestañas de respaldo aplican `encodeURIComponent` y aislamiento `noopener,noreferrer`.
- **Protección contra Prototype Pollution:** El motor i18n bloquea claves peligrosas (`__proto__`, `constructor`, `prototype`) durante la resolución dinámica.
- **Portal Web Sanitizado:** Los enlaces de descarga validan protocolo `https:` y la documentación interactiva sanitiza el Markdown renderizado mediante DOMPurify.
