# Tareas — HITO-020 Publicación y guías

> Derivadas de plan.md. Hito manual: las ejecuta el usuario.

## Increment 1 — Empaquetado y publicación (US-058)
- [x] 1.1 Comprobar el scope @nebula en npm y, si está ocupado, redactar el ADR de nombre alterno antes de seguir (AC-058.4)
- [x] 1.2 Crear LICENSE MIT en la raíz y copiarlo a ambos paquetes (AC-058.1)
- [x] 1.3 Añadir license, repository, publishConfig.access público y homepage en packages/tokens/package.json (AC-058.1)
- [x] 1.4 Añadir license, repository, publishConfig.access público y homepage en packages/ui/package.json (AC-058.1)
- [x] 1.5 Actualizar los README de ambos paquetes con instalación, importación de CSS y ejemplo mínimo (AC-058.1)
- [x] 1.6 Escribir la tabla major/minor/patch y resolver AC-058.3 frente a ADR 0009 en 0.x (AC-058.3)
- [x] 1.7 Ampliar el peer de tokens, configurar Changesets y comprobar que un minor de tokens no vuelve mayor a @nebulafrw/ui; se completa tras 1.8 (AC-058.3)
- [x] 1.8 Instalar @changesets/cli@^2, crear .changeset/config.json, los scripts changeset, version-packages y release y el changeset inicial (AC-058.2)
- [x] 1.9 Verificar el empaquetado con npm run build:lib, npm pack --dry-run (subrutas, dist/chunks, LICENSE) y NEBULA_DIST=1 en la demo (AC-058.1)
- [x] 1.10 Instalar los tarballs en una carpeta temporal, compilar un consumidor Vite y correr typecheck, pruebas y mutación (AC-058.1)
- [x] 1.11 Crear release.yml (verify con test:a11y, version, publish con firma) y ampliar quality-gate.yml (AC-058.1, AC-058.2)
- [ ] 1.11b Con el remoto creado: generar las primeras referencias de capturas y firmar la revisión con lector de pantalla; va después de 1.15 (AC-058.1, AC-058.2)
- [ ] 1.12 Crear el entorno npm-publish con revisores y los secretos, proteger main, fusionar por PR y publicar la primera versión solo con aprobación explícita; es el último paso (AC-058.1, AC-058.2)
- [x] 1.13 Escenarios Gherkin en tests/features/hito-020-us-058.feature con sus steps (AC-058.1, AC-058.2, AC-058.3)
- [x] 1.14 Prueba packages/ui/tests/publicacion.test.ts sobre los metadatos de ambos package.json (AC-058.1)
- [x] 1.15 doc-check: actualizar docs/catalog/quality-pipeline.md y docs/ARCHITECTURE.md con docs-rewrite

## Increment 2 — Guías y manuales públicos (US-068)
- [x] 2.1 Crear docs/human-explanations/primeros-pasos-con-nebula.md, actualizar use-nebula-in-an-app.md y register-icons.md y reproducir en carpeta temporal (AC-068.1)
- [x] 2.2 Crear docs/to-skills/armar-un-componente.md (componente propio y contribución) con el checklist y enlaces verificados (AC-068.1)
- [x] 2.3 Completar docs/to-skills/publicar-con-changesets.md con el flujo de contribución (AC-068.1)
- [x] 2.4 Ampliar docs/to-skills/customize-theme-and-motion.md con tokens, tema y densidad (AC-068.1)
- [x] 2.5 Verificar con grep que las guías no asumen el ERP ni el generador (AC-068.2)
- [x] 2.6 Enlazar las cuatro guías desde docs/ARCHITECTURE.md, docs/README.md y los README de los paquetes (AC-068.1)
- [x] 2.7 Pruebas unitarias: no aplica, entregable documental (AC-068.1, AC-068.2)
- [x] 2.8 doc-check: docs-rewrite --check sobre docs/ sin hallazgos (AC-068.1, AC-068.2)

## Increment 3 — QA Increment con pruebas simultáneas
- [ ] 3.1 Ejecutar bossdream-core:qa-increment y qa-run en modo costoso (AC-058.1, AC-058.2, AC-058.3, AC-058.4, AC-068.1, AC-068.2)
- [ ] 3.2 Ejecutar en simultáneo lo paralelizable dentro de Vitest, Cucumber y Stryker y serializar con motivo el tarball temporal y el PR de prueba (todos los AC)
- [ ] 3.3 Incluir en el Reporte de Desarrollo la tabla paralelo / serial / motivo con tiempos (todos los AC)
- [ ] 3.4 Cierre: marcar casillas, vaciar o eliminar .claude/.active-plan y commitear sin push, incluidos plans/ y bossdream_projects/ (todos los AC)
