# language: es
Característica: Presupuesto de rendimiento por punto de entrada

  @borde @cubre:AC-057.2
  Escenario: Una entrada de 61 kB de JavaScript supera la base de 60 kB
    Dado un presupuesto con base de 60 kB de JS y 10 kB de CSS y tope de 100 kB de JS y 15 kB de CSS
    Y la entrada "NebulaButton" pesa 61 kB de JS y 1 kB de CSS
    Cuando se evalúa el presupuesto de la entrada
    Entonces el presupuesto falla con código 1
    Y el informe menciona "js 61 kB supera el limite de 60 kB"

  @borde @cubre:AC-057.2
  Escenario: Una entrada con 10.1 kB de CSS supera la base de 10 kB
    Dado un presupuesto con base de 60 kB de JS y 10 kB de CSS y tope de 100 kB de JS y 15 kB de CSS
    Y la entrada "NebulaButton" pesa 1 kB de JS y 10.1 kB de CSS
    Cuando se evalúa el presupuesto de la entrada
    Entonces el presupuesto falla con código 1
    Y el informe menciona "css 10.1 kB supera el limite de 10 kB"

  @borde @cubre:AC-057.3
  Escenario: Un límite ampliado sin motivo se rechaza
    Dado un presupuesto con base de 60 kB de JS y 10 kB de CSS y tope de 100 kB de JS y 15 kB de CSS
    Y la entrada "NTable" tiene un límite de 80 kB de JS sin motivo
    Y la entrada "NTable" pesa 70 kB de JS y 1 kB de CSS
    Cuando se evalúa el presupuesto de la entrada
    Entonces el presupuesto falla con código 1
    Y el informe menciona "sin motivo"

  @borde @cubre:AC-057.3
  Escenario: Una entrada de 101 kB falla aun con motivo
    Dado un presupuesto con base de 60 kB de JS y 10 kB de CSS y tope de 100 kB de JS y 15 kB de CSS
    Y la entrada "NTable" tiene un límite de 101 kB de JS con motivo "tabla virtual"
    Y la entrada "NTable" pesa 101 kB de JS y 1 kB de CSS
    Cuando se evalúa el presupuesto de la entrada
    Entonces el presupuesto falla con código 2
    Y el informe menciona "supera el tope de 100 kB"

  @borde @cubre:AC-057.3
  Escenario: Una entrada de 100 kB con límite de 100 kB y motivo pasa
    Dado un presupuesto con base de 60 kB de JS y 10 kB de CSS y tope de 100 kB de JS y 15 kB de CSS
    Y la entrada "NTable" tiene un límite de 100 kB de JS con motivo "tabla virtual"
    Y la entrada "NTable" pesa 100 kB de JS y 1 kB de CSS
    Cuando se evalúa el presupuesto de la entrada
    Entonces el presupuesto pasa

  @borde @cubre:AC-057.2
  Escenario: Una entrada de 60 kB de JavaScript exactos pasa
    Dado un presupuesto con base de 60 kB de JS y 10 kB de CSS y tope de 100 kB de JS y 15 kB de CSS
    Y la entrada "NebulaButton" pesa 60 kB de JS y 10 kB de CSS
    Cuando se evalúa el presupuesto de la entrada
    Entonces el presupuesto pasa

  @error @cubre:AC-057.4
  Escenario: Una biblioteca pesada importada estáticamente falla
    Cuando se mide la entrada "HeavyEstatica" de la fixture con la biblioteca pesada "e2e/fixtures/heavy/heavy-lib"
    Entonces la medición termina con código 1
    Y la salida de la medición menciona "biblioteca pesada en los chunks iniciales"

  @borde @cubre:AC-057.4
  Escenario: La misma biblioteca cargada con import dinámico pasa
    Cuando se mide la entrada "HeavyDiferida" de la fixture con la biblioteca pesada "e2e/fixtures/heavy/heavy-lib"
    Entonces la medición termina con código 0
    Y la salida de la medición menciona "diferido"

  @happy @cubre:AC-057.1
  Escenario: NebulaButton queda dentro del presupuesto
    Cuando se mide la entrada "NebulaButton" del proyecto
    Entonces la medición termina con código 0
    Y la salida de la medición menciona "NebulaButton: JS"
