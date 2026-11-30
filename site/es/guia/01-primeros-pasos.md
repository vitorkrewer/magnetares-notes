# Primeros Pasos con Magnetares Notes

**Magnetares Notes** es una aplicación de escritorio **100% local-first** para notas y gestión personal del conocimiento (PKM), desarrollada con **Go (Wails)**, **React** y **SQLite**. Tus notas, tareas, fragmentos de código y mapas mentales permanecen directamente en tu computadora: rápidos, privados y disponibles sin conexión, sin cuentas obligatorias ni suscripciones.

![Editor Principal de Magnetares Notes](../assets/screenshots/editor.png)

## 1. Opciones de Instalación

Descarga la versión más reciente desde la [Página Oficial de Releases](https://github.com/vitorkrewer/magnetares-notes/releases/latest):

| Plataforma | Paquete | Recomendado para |
| :--- | :--- | :--- |
| **Windows 10 / 11** | `MagnetaresNotes-Setup-x64.exe` | Instalación estándar de escritorio con accesos directos en el Menú Inicio. |
| **Windows Portátil** | `MagnetaresNotes-Portable-x64.zip` | Memorias USB, laboratorios u oficinas sin permisos de administrador. |
| **Linux** | `.AppImage` / `.deb` | Ubuntu, Debian, Fedora, Arch y otras distribuciones modernas. |
| **macOS** | `.dmg` / `.app` | Mac con Apple Silicon e Intel. |

> [!TIP]
> **Edición Portátil USB:** Descomprime el paquete portátil en cualquier carpeta o pendrive. Magnetares detecta el archivo `magnetares.db` junto al ejecutable y mantiene toda tu base de datos y preferencias autocontenidas.

## 2. Arquitectura SQLite Local-First

A diferencia de las aplicaciones exclusivamente en la nube que encierran tus datos en servidores propietarios:

- **Base de datos SQLite única:** Todas las notas, cuadernos, carpetas, etiquetas, tareas, stickers y Flujos de Ideas se guardan localmente en SQLite con transacciones ACID.
- **Cero telemetría:** Sin rastreadores, píxeles de seguimiento ni recopilación de datos en segundo plano.
- **Inicio y búsqueda instantáneos:** El filtrado y la navegación corren de forma nativa en Go con respuesta inmediata.

## 3. Cambio de Idioma (Novedad en v2.2.0)

A partir de la versión **v2.2.0**, Magnetares Notes incluye soporte nativo de interfaz en **Portugués (Brasil)**, **Inglés** y **Español** dentro de la aplicación de escritorio, con detección automática según el idioma del sistema operativo:

1. Abre **Configuración** (ícono de engranaje en la esquina inferior izquierda).
2. En **Idioma**, elige **Português (Brasil)**, **English** o **Español**.
3. Toda la interfaz —barra lateral, barra de herramientas, panel de elementos vinculados, diálogos y galería de plantillas— se actualiza al instante sin reiniciar la app.

> [!NOTE]
> Tu preferencia de idioma se guarda localmente y se restaura automáticamente cada vez que abres Magnetares Notes.

## 4. Organización de tu Espacio de Trabajo

Magnetares ofrece una jerarquía flexible diseñada para estudio académico, ingeniería de software y organización personal:

- **Cuadernos y Carpetas:** Agrupa notas por asignatura, proyecto o cliente.
- **Etiquetas y Favoritos:** Marca notas frecuentes y filtra por etiquetas de colores.
- **Tipos de Documento:** Crea **Notas Ricas**, **Notas de Código (Monaco)**, **Listas de Tareas** o **Flujos de Ideas (Mapas Mentales)** directamente desde la barra lateral.
