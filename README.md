# Gestor de Notas

Archivos:
- `index.html` — Interfaz principal
- `styles.css` — Estilos
- `app.js` — Lógica: crear, editar, borrar, importar/exportar (localStorage)

Uso:
- Abrir: http://localhost:5500/data/notes/
- Añadir título, contenido, etiquetas y marcar como fijada si quieres que aparezca arriba.
- Botones: Exportar JSON, Importar JSON, Borrar todo.

Persistencia:
- Las notas se guardan en `localStorage` con la clave `notes_app_v1`.

Funciones avanzadas sugeridas:
- Añadir sincronización con backend.
- Añadir formatos enriquecidos (Markdown).
- Filtros por etiqueta y por fecha.
