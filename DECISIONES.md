# Decisiones del proyecto

## SPA y documentos para Diseño

El equipo eligió Hash Routing con una clase `Router` y `index.html` como entrada de la SPA. Cada pantalla conserva su documento HTML completo y su menú lateral cuando corresponda, para poder evaluarse por separado en Diseño. La SPA carga esos documentos con `fetch`, extrae su `<main>` con `DOMParser` y utiliza únicamente el lateral de `index.html`.

Los controladores JavaScript se reutilizarán en ambos modos. Un módulo ligero compartirá los datos que lo necesiten, con la API y el sistema de sesión existentes. Se consideraron las plantillas en `index.html`, pero se descartaron para conservar los documentos semánticos completos como fuente de cada vista.

Ayuda de la IA: revisó las alternativas con el equipo y preparó el plan de migración por fases.
