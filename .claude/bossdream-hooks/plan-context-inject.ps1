$ErrorActionPreference = 'Stop'
Import-Module (Join-Path $PSScriptRoot 'prompt-matchers.psm1')
$raw = [Console]::In.ReadToEnd()
if (-not $raw) { exit 0 }
try { $j = $raw | ConvertFrom-Json } catch { exit 0 }

$proj = [string]$j.cwd
if (-not $proj) { $proj = $env:CLAUDE_PROJECT_DIR }
if (-not $proj) { exit 0 }
Import-Module (Join-Path $PSScriptRoot 'plugin-paths.psm1')
$proj = Get-ProjectRoot $proj

$prompt = [string]$j.prompt
$isPlan = Test-BossdreamPlanPrompt $prompt
$isImplement = Test-BossdreamImplementPrompt $prompt
if (-not ($isPlan -or $isImplement)) { exit 0 }

$activeProjectFile = Join-Path $proj '.claude/.active-project'
if (-not (Test-Path $activeProjectFile)) { exit 0 }
$slug = "$(Get-Content -Encoding utf8 $activeProjectFile -Raw)".Trim()
if (-not $slug) { exit 0 }

$destDir = Join-Path $proj "bossdream_projects/$slug"
$dotDir = Join-Path $destDir '.bossdream-project'
if (-not (Test-Path (Join-Path $dotDir 'project.json'))) { exit 0 }

$bibliaDir = Join-Path $destDir 'biblia'
function Read-Biblia([string]$Name) {
  $path = Join-Path $bibliaDir $Name
  if (-not (Test-Path $path)) { return $null }
  return [System.IO.File]::ReadAllText($path, [System.Text.Encoding]::UTF8).Trim()
}

$requerimientos = Read-Biblia 'requerimientos.md'
$entendimiento = Read-Biblia 'entendimiento.md'
$notasText = Read-Biblia 'notas.md'
if (-not $requerimientos -and -not $entendimiento) { exit 0 }

$notas = @()
if ($notasText) {
  $inNotas = $false
  foreach ($line in ($notasText -split '\r?\n')) {
    if ($line -match '^##\s+Notas\s*$') { $inNotas = $true; continue }
    if ($line -match '^##\s+') { $inNotas = $false; continue }
    if ($inNotas -and $line.Trim()) { $notas += $line.TrimEnd() }
  }
}

$progressPath = Join-Path $dotDir 'plan-progress.json'
$progress = if (Test-Path $progressPath) { Get-Content -Encoding utf8 $progressPath -Raw | ConvertFrom-Json } else { [PSCustomObject]@{ status = 'not-started'; planned = @(); pending = @() } }
$plannedList = (@($progress.planned) -join ', ')
$pendingList = (@($progress.pending) -join ', ')

$ctx = "[proyecto-activo] '$slug'. La biblia del proyecto (solo lectura: un cambio de alcance se corrige en el plugin de documentacion profesional y se vuelve a ingerir) es el contexto de este trabajo; no partas de una historia suelta.`n"
if ($requerimientos) { $ctx += "`n=== biblia/requerimientos.md ===`n$requerimientos`n" }
if ($entendimiento) { $ctx += "`n=== biblia/entendimiento.md ===`n$entendimiento`n" }
if ($notas.Count -gt 0) { $ctx += "`n=== biblia/notas.md (## Notas) ===`n$($notas -join "`n")`n" }

$hitosPath = Join-Path $dotDir 'hitos.json'
if (Test-Path $hitosPath) {
  $ctx += "`nProgreso de hitos (plan-progress.json): planned=[$plannedList] pending=[$pendingList]. Cada corrida de /bossdream-plan cubre un hito (el primero pendiente salvo que el usuario indique otro; sus US estan en .bossdream-project/hitos.json)."
  if ($isPlan) {
    $ctx += " Al cerrar la corrida, invoca `${CLAUDE_PLUGIN_ROOT}/scripts/plan-progress-update.ps1 -ProjectSlug $slug -Completed <HITO-NNN> para mover el hito de pending a planned. Agrega siempre el QA Increment como ultimo increment del plan. roadmap.md es solo indice, nunca ejecutable."
  }
}

(@{ hookSpecificOutput = @{ hookEventName = 'UserPromptSubmit'; additionalContext = $ctx } } | ConvertTo-Json -Compress -Depth 5)
exit 0
