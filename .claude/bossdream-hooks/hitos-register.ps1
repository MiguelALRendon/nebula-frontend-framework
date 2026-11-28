param(
  [string]$ProjectDir = $env:CLAUDE_PROJECT_DIR,
  [Parameter(Mandatory=$true)][string]$ProjectSlug,
  [Parameter(Mandatory=$true)][string]$HitosFile
)
$ErrorActionPreference = 'Stop'

if (-not $ProjectDir) { $ProjectDir = (Get-Location).Path }
$destDir = Join-Path $ProjectDir "bossdream_projects/$ProjectSlug"
$dotDir = Join-Path $destDir '.bossdream-project'
$reqPath = Join-Path $destDir 'biblia/requerimientos.md'
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

function Stop-Hitos([string[]]$Errors) {
  [Console]::Error.WriteLine('hitos-register: no se escribio nada. Errores:')
  foreach ($e in $Errors) { [Console]::Error.WriteLine("  - $e") }
  exit 1
}

$classification = $null
$projectJsonPath = Join-Path $dotDir 'project.json'
if (Test-Path $projectJsonPath) { try { $classification = [string](Get-Content -Encoding utf8 $projectJsonPath -Raw | ConvertFrom-Json).classification } catch { $classification = $null } }
$simpleSinRequerimientos = ($classification -eq 'Simple') -and (-not (Test-Path $reqPath))
if (-not (Test-Path $reqPath) -and -not $simpleSinRequerimientos) { Stop-Hitos @("no existe biblia/requerimientos.md en '$destDir': corre la ingesta (project-ingest.ps1) primero.") }
if (-not (Test-Path $HitosFile)) { Stop-Hitos @("no existe el archivo de hitos '$HitosFile'.") }

$errors = [System.Collections.Generic.List[string]]::new()

# --- US de la biblia y sus dependencias (la biblia solo se lee, nunca se modifica) ---
$usOrder = [System.Collections.Generic.List[string]]::new()
$deps = @{}
$curUs = $null
$reqLines = if (Test-Path $reqPath) { [System.IO.File]::ReadAllLines($reqPath, [System.Text.Encoding]::UTF8) } else { @() }
foreach ($line in $reqLines) {
  if ($line -match '^#+\s*(US-\d+[\w-]*)') {
    $curUs = $Matches[1].ToUpperInvariant()
    if (-not $usOrder.Contains($curUs)) { $usOrder.Add($curUs); $deps[$curUs] = @() }
    continue
  }
  if ($curUs -and $line -match '\*\*Dependencias:?\*\*:?\s*(.*)$') {
    $found = @([regex]::Matches($Matches[1], 'US-\d+[\w-]*') | ForEach-Object { $_.Value.ToUpperInvariant() })
    $deps[$curUs] = @($deps[$curUs] + $found)
  }
}
if ($usOrder.Count -eq 0 -and -not $simpleSinRequerimientos) { $errors.Add('biblia/requerimientos.md no declara ninguna User Story (US-NNN).') }

# --- Hitos propuestos ---
try { $doc = Get-Content -Encoding utf8 $HitosFile -Raw | ConvertFrom-Json } catch { Stop-Hitos @("'$HitosFile' no es JSON valido: $($_.Exception.Message)") }
$hitos = @($doc.hitos)
if ($hitos.Count -eq 0 -or $null -eq $doc.hitos) { $errors.Add('el archivo no trae hitos[] o esta vacio.') }

$hitoIndexOfUs = @{}
$seenIds = @{}
for ($i = 0; $i -lt $hitos.Count; $i++) {
  $h = $hitos[$i]
  $id = [string]$h.id
  if ($id -notmatch '^HITO-\d+$') { $errors.Add("hitos[$i].id '$id' no cumple HITO-NNN."); continue }
  if ($seenIds.ContainsKey($id)) { $errors.Add("hitos[$i].id '$id' repetido.") }
  $seenIds[$id] = $true
  if (-not ([string]$h.nombre).Trim()) { $errors.Add("$id sin nombre.") }
  $cubre = @($h.cubre)
  if (($cubre.Count -eq 0 -or $null -eq $h.cubre) -and -not $simpleSinRequerimientos) { $errors.Add("$id no cubre ninguna US."); continue }
  if ($simpleSinRequerimientos -and $hitos.Count -gt 1) { $errors.Add('un proyecto Simple sin requerimientos.md es un unico hito (HITO-001).') }
  foreach ($us in $cubre) {
    $usId = ([string]$us).ToUpperInvariant()
    if (-not $usOrder.Contains($usId)) { $errors.Add("$id cubre '$usId', que no existe en la biblia."); continue }
    if ($hitoIndexOfUs.ContainsKey($usId)) { $errors.Add("$usId esta en mas de un hito ($($hitos[$hitoIndexOfUs[$usId]].id) y $id).") }
    else { $hitoIndexOfUs[$usId] = $i }
  }
}
foreach ($us in $usOrder) {
  if (-not $hitoIndexOfUs.ContainsKey($us)) { $errors.Add("$us no esta en ningun hito.") }
}
foreach ($us in $usOrder) {
  if (-not $hitoIndexOfUs.ContainsKey($us)) { continue }
  foreach ($dep in @($deps[$us])) {
    if (-not $usOrder.Contains($dep)) { $errors.Add("$us declara la dependencia '$dep', que no existe en la biblia."); continue }
    if (-not $hitoIndexOfUs.ContainsKey($dep)) { continue }
    if ($hitoIndexOfUs[$us] -lt $hitoIndexOfUs[$dep]) {
      $errors.Add("$us (en $($hitos[$hitoIndexOfUs[$us]].id)) precede a su dependencia $dep (en $($hitos[$hitoIndexOfUs[$dep]].id)).")
    }
  }
}

if ($errors.Count -gt 0) { Stop-Hitos $errors.ToArray() }

# --- Escritura (solo si todo valida) ---
New-Item -ItemType Directory -Force -Path $dotDir | Out-Null
$hitosOut = @($hitos | ForEach-Object {
  [ordered]@{ id = [string]$_.id; nombre = [string]$_.nombre; cubre = @($_.cubre | ForEach-Object { ([string]$_).ToUpperInvariant() }); propuesta = [string]$_.propuesta }
})
[System.IO.File]::WriteAllText((Join-Path $dotDir 'hitos.json'), (([ordered]@{ hitos = $hitosOut }) | ConvertTo-Json -Depth 6), $utf8NoBom)

$progressPath = Join-Path $dotDir 'plan-progress.json'
$progress = if (Test-Path $progressPath) { Get-Content -Encoding utf8 $progressPath -Raw | ConvertFrom-Json } else { [PSCustomObject]@{ status = 'not-started'; planned = @(); pending = @() } }
$planned = @($progress.planned)
$pending = @($hitosOut | ForEach-Object { $_.id } | Where-Object { $planned -notcontains $_ })
$progress.planned = $planned
$progress.pending = $pending
$progress.status = if ($planned.Count -eq 0) { 'not-started' } elseif ($pending.Count -eq 0) { 'complete' } else { 'in-progress' }
[System.IO.File]::WriteAllText($progressPath, ($progress | ConvertTo-Json -Depth 8), $utf8NoBom)

$projectName = $ProjectSlug
$projectJsonPath = Join-Path $dotDir 'project.json'
if (Test-Path $projectJsonPath) {
  try { $n = (Get-Content -Encoding utf8 $projectJsonPath -Raw | ConvertFrom-Json).name; if ($n) { $projectName = $n } } catch {}
}
$sb = [System.Text.StringBuilder]::new()
[void]$sb.AppendLine("# Roadmap - $projectName")
[void]$sb.AppendLine()
[void]$sb.AppendLine('> Indice generado por `hitos-register.ps1`; no se edita a mano ni es ejecutable. Cada corrida de `/bossdream-plan` cubre un hito y genera su propio `plans/<feature>/plan.md`. La agrupacion y el orden de los hitos son propuesta del planner, confirmada por el usuario; la biblia no se modifica.')
[void]$sb.AppendLine()
[void]$sb.AppendLine('| Hito | Nombre | Cubre | Propuesta del planner |')
[void]$sb.AppendLine('|---|---|---|---|')
foreach ($h in $hitosOut) {
  [void]$sb.AppendLine("| $($h.id) | $($h.nombre) | $($h.cubre -join ', ') | $($h.propuesta) |")
}
[System.IO.File]::WriteAllText((Join-Path $destDir 'roadmap.md'), $sb.ToString(), $utf8NoBom)

Write-Output "hitos-register OK: $($hitosOut.Count) hito(s) registrados para '$ProjectSlug' ($($usOrder.Count) US cubiertas); pending=[$($pending -join ', ')]. Escritos hitos.json, plan-progress.json y roadmap.md."
