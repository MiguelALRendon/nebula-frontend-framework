# language: es
@region
Característica: Formatos regionales

  @error @cubre:AC-070.1
  Escenario: Una región desconocida cae a México y avisa una sola vez
    Cuando se fija la región "zz-gherkin" 2 veces
    Entonces la región activa es "mx"
    Y se ha emitido 1 aviso de región

  @error @cubre:AC-070.3
  Escenario: Registrar un id ya existente se rechaza
    Cuando se registra la región "us" con locale "es-CO" y moneda "COP"
    Entonces la operación falla con "ya registrada"

  @error @cubre:AC-070.3
  Escenario: Registrar una región sin moneda se rechaza
    Cuando se registra la región "g-sin" con locale "es-CO" y moneda ""
    Entonces la operación falla con "Moneda no válida"

  @error @cubre:AC-070.3
  Escenario: Una moneda desconocida se rechaza
    Cuando se registra la región "g-zzz" con locale "es-CO" y moneda "ZZZ"
    Entonces la operación falla con "Moneda no válida"

  @error @cubre:AC-070.3
  Escenario: Un archivo JSON inválido se rechaza
    Cuando se carga el texto de regiones "[{"
    Entonces la operación falla con "JSON"

  @error @cubre:AC-070.3
  Escenario: Un lote con una entrada parcial no registra ninguna
    Cuando se carga un lote con la región válida "g-lote" y otra sin locale
    Entonces la operación falla con "Locale no válido"
    Y la región "g-lote" sigue sin existir

  @borde @cubre:AC-070.2
  Escenario: México es el formato por defecto
    Entonces la región activa es "mx"
    Y la fecha "2026-11-20" en formato numérico es "20/11/2026"

  @borde @cubre:AC-070.1
  Escenario: Estados Unidos en inglés usa mes primero y dólares
    Dado la región activa "us"
    Y el idioma global "en"
    Entonces la fecha "2026-11-20" en formato numérico es "11/20/2026"
    Y el importe 1234.5 con código de moneda es "USD 1,234.50"

  @borde @cubre:AC-070.1
  Escenario: Estados Unidos en español escribe los meses en español
    Dado la región activa "us"
    Y el idioma global "es"
    Entonces la fecha "2026-11-20" en formato largo es "20 de noviembre de 2026"

  @borde @cubre:AC-070.1
  Escenario: Canadá usa el orden año, mes y día
    Dado la región activa "ca"
    Entonces la fecha "2026-11-20" en formato numérico es "2026-11-20"

  @borde @cubre:AC-070.1
  Escenario: Una fecha que no existe no se convierte en otra
    Entonces la fecha "2026-02-29" en formato numérico es ""

  @borde @cubre:AC-070.1
  Escenario: En Estados Unidos la semana empieza en domingo aun con el calendario abierto
    Dado un calendario abierto en la región por defecto
    Cuando cambia la región activa a "us"
    Entonces el primer día de la cabecera es "D"

  @happy @cubre:AC-070.3
  Escenario: Un país precargado desde configuración se usa en los importes
    Cuando se carga el archivo de regiones de la demo
    Y cambia la región activa a "co"
    Entonces el importe 1234567.8 es "$ 1.234.568"
