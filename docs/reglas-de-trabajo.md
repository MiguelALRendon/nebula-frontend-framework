# Reglas de trabajo

Reglas dadas por el responsable del proyecto sobre cómo se ejecutan los hitos. Complementan la [constitución](constitution.md); solo el responsable las cambia.

## Alcance y avance

- Los hitos se encadenan sin pausas. Solo se detiene el trabajo ante una decisión que corresponda al responsable.
- No se pasa al siguiente hito con una decisión abierta.
- No se omite ningún paso de los planes, salvo el QA final (ver «Cierre»).
- No se permite deuda técnica, tampoco la heredada: se resuelve, no se registra.

## Verificación

- E2E en local: solo Chromium. Firefox y WebKit van en CI.
- Mutación: solo en CI, nunca en local.
- Navegadores de prueba siempre sin ventana (headless): nada que robe el foco del equipo.
- Pruebas, revisiones y auditorías se acotan a lo cambiado desde el último commit. No se corren suites completas salvo que el responsable las pida.

## Auditorías

- Se hacen por hito, no por increment.
- Secuencia: smoker y auditoría SOLID; el implementador corrige todo; los auditores revisan solo lo corregido; verificador final; commit.
- Quien coordina no corrige ni prueba: delega en los agentes.

## Cierre

- El «QA Increment» final de cada hito queda excluido. No se marcan sus casillas ni se emite un veredicto de QA propio.
- Un solo commit por hito, nunca por increment, marcado `INCOMPLETO: falta el QA final`.
- Se hace commit, sin push.
- `.claude/` y `.bossdream-project/` no se commitean.

## Permisos

- La instalación de dependencias (`npm` y lo que haga falta) está autorizada.
- Todo lo que requiera `sudo` se consulta antes.

## Diseño y código

- `DESIGN.md` solo cambia mediante un ADR aprobado por el responsable.
- Cero comentarios ([regla](../.claude/rules/comentarios.md)) y estilos solo con tokens.
- Los componentes nuevos entran en la demo en el HITO-011.

## Comunicación

- El avance se informa por pasos hechos y pendientes, sin «ya casi» ni estimaciones sin fundamento.
- Antes de decir que algo sigue corriendo, se comprueba su actividad real.
