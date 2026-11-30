# Editor Rico, Plantillas y Ciencias

El editor de Magnetares Notes está construido sobre **Tiptap / ProseMirror** y ampliado con bloques especializados para estudio académico, ciencias y productividad.

## 1. Formato y Bloques Avanzados

Da formato a tus textos con la barra superior o atajos Markdown (`# `, `**negrita**`, `` `código` ``, `- `):

- **Encabezados (`H1`–`H3`)** estructurados automáticamente para exportación PDF/DOCX.
- **Tablas** con inserción dinámica de filas y columnas.
- **Bloques Callout** (Nota, Consejo, Atención, Importante) para destacar conceptos clave.
- **Bloques Desplegables (Recuerdo Activo):** Oculta preguntas y respuestas para autoevaluarte durante sesiones de estudio.
- **Cálculos en Línea:** Escribe expresiones matemáticas simples dentro de tus notas y obtén el resultado al instante.

## 2. Galería de 26 Plantillas

No empieces desde una hoja en blanco. Haz clic en **Plantillas** para explorar **26 modelos listos para usar**:

- **Académico y Estudio:** Método Cornell, Revisión Bibliográfica, Resumen de Clase, Guía de Examen, Informe de Laboratorio.
- **Ingeniería y Tecnología:** Registro de Decisiones de Arquitectura (ADR), Investigación de Bugs, Planificación de Sprint, Especificación de API.
- **Personal y Productividad:** Revisión Semanal, Acta de Reunión, Resumen de Proyecto, Matriz de Decisión, Diario Personal.

> [!TIP]
> Puedes insertar una plantilla en una nota nueva o añadirla al final de un documento existente manteniendo todos los bloques completamente editables.

## 3. Matemáticas con KaTeX y Química con mhchem

Magnetares Notes renderiza fórmulas científicas con **KaTeX** de forma local y sin conexión:

- **Fórmulas en Línea:** Inserta expresiones dentro del texto, como `$E = mc^2$` o `$\int_0^\infty e^{-x^2}\,dx = \frac{\sqrt{\pi}}{2}$`.
- **Ecuaciones en Bloque:** Muestra matrices, integrales y demostraciones centradas en su propia línea.
- **Química (`mhchem`):** Escribe reacciones balanceadas e isótopos con `\ce{2H2 + O2 -> 2H2O}` o `\ce{CO2 + H2O <=> H2CO3}`.

> [!IMPORTANT]
> Desde la versión **v2.2.0**, todos los bloques KaTeX aplican renderizado endurecido (`trust: false`, `maxExpand: 1000`) para bloquear macros maliciosas o inyección HTML insegura sin perder compatibilidad con LaTeX/mhchem.

## 4. Diagramas con Mermaid.js

Crea diagramas visuales directamente desde texto con bloques **Mermaid.js**:

```mermaid
flowchart LR
    A[Notas Brutas] --> B[Enlaces Wiki]
    B --> C[Grafo Mis Conexiones]
    C --> D[Conocimiento Estructurado]
```

Tipos soportados: **Diagramas de Flujo**, **Secuencia**, **Clases**, **Estados**, **Entidad-Relación (ER)** y **Gantt**.
