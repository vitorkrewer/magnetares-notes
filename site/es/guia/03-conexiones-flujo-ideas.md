# Grafo Mis Conexiones y Flujo de Ideas

Magnetares Notes convierte documentos aislados en una base de conocimiento interconectada mediante enlaces bidireccionales y mapas mentales visuales.

![Grafo Interactivo Mis Conexiones](../assets/screenshots/minhas-conexoes-grafo.jpg)

## 1. Enlazando Notas con `[[Nota]]`

Escribe `[[` en cualquier lugar del editor para abrir el autocompletado en vivo:

1. Busca el título de cualquier nota existente y presiona **Enter** para insertar un enlace interactivo.
2. Haz clic en cualquier chip `[[Nota]]` para saltar directamente al documento vinculado.
3. Abre el panel lateral **Elementos Vinculados** para consultar:
   - **Enlaces Salientes:** Notas referenciadas por el documento actual.
   - **Backlinks (Enlaces Entrantes):** Todas las notas que apuntan al documento actual.
   - **Tareas y Flujos Relacionados:** Elementos visuales conectados a la nota activa.

> [!TIP]
> Utiliza enlaces `[[Nota]]` para conectar apuntes de clase con conceptos teóricos, actas de reunión con especificaciones o artículos científicos con tu tesis.

## 2. Explorando el Grafo Mis Conexiones

Abre **Mis Conexiones** desde la barra lateral para visualizar tu espacio de trabajo como un grafo interactivo:

- **Zoom y Desplazamiento:** Navega con fluidez entre cientos de notas conectadas.
- **Búsqueda y Filtros:** Destaca cuadernos específicos, etiquetas o notas huérfanas sin conexiones.
- **Clic para Abrir:** Selecciona cualquier nodo para inspeccionar sus conexiones o abrir la nota en el editor.
- **Detección de Núcleos:** Los nodos más grandes revelan los temas centrales con mayor cantidad de backlinks.

## 3. Flujo de Ideas (Mapas Mentales Visuales)

Cuando el texto lineal no alcanza, usa **Flujo de Ideas** para organizar conceptos en un lienzo infinito:

- **Nodos y Ramas:** Añade conceptos principales, ramas secundarias y tarjetas con colores personalizados.
- **Conexiones Etiquetadas:** Une nodos con flechas y etiquetas para representar causas, flujos o jerarquías.
- **Vínculo Directo con Notas:** Asocia notas existentes a los nodos del mapa mental para abrir el documento completo con un clic.
- **Controles de Zoom y Ajuste Automático:** Centra diagramas extensos durante sesiones de lluvia de ideas o presentaciones.

> [!NOTE]
> Cada Flujo de Ideas se almacena en tu base SQLite local y se incluye automáticamente en tus respaldos y sincronización.
