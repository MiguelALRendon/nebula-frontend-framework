param(
  [string]$ProjectDir = $env:CLAUDE_PROJECT_DIR,
  [Parameter(Mandatory=$true)][string]$ProjectSlug,
  [Parameter(Mandatory=$true)][string]$Origen,
  [string]$ProjectId
)
$ErrorActionPreference = 'Stop'

function Stop-Ingest([string]$Message, [int]$Code = 1) {
  [Console]::Error.WriteLine("project-ingest: $Message")
  exit $Code
}

function Read-Utf8([string]$Path) {
  return [System.IO.File]::ReadAllText($Path, [System.Text.Encoding]::UTF8).TrimStart([char]0xFEFF)
}

function Get-Title([string]$Text) {
  $m = [regex]::Match($Text, '(?m)^#\s+(?:[^\r\n]*?\s[—\-]\s+)?(?<t>[^\r\n]+)\r?$')
  if ($m.Success) { return $m.Groups['t'].Value.Trim() }
  return $null
}

function Get-Classification([string]$Text) {
  $m = [regex]::Match($Text, '(?im)clasificaci[oó]n(?:\s*\([^)\r\n]*\))?\W{0,8}(?<c>simple|medio|complejo)\b(?!\s*/\s*(?:simple|medio|complejo))')
  if (-not $m.Success) { return $null }
  $c = $m.Groups['c'].Value.ToLowerInvariant()
  return ($c.Substring(0, 1).ToUpperInvariant() + $c.Substring(1))
}

if (-not $ProjectDir) { $ProjectDir = (Get-Location).Path }

$originDir = if (Test-Path -LiteralPath $Origen -PathType Container) { $Origen } else { $null }
if (-not $originDir) { Stop-Ingest "'$Origen' no es una carpeta: pasa la carpeta donde el plugin de documentacion profesional dejo requerimientos.md y entendimiento.md." 2 }

function Find-OriginDoc([string]$Name, [switch]$Optional) {
  $hit = Get-ChildItem -LiteralPath $originDir -File | Where-Object { $_.Name -ieq $Name } | Select-Object -First 1
  if (-not $hit) {
    if ($Optional) { return $null }
    Stop-Ingest "no se encontro $Name en '$originDir'." 2
  }
  return $hit.FullName
}
$entSource = Find-OriginDoc 'entendimiento.md'
$reqSource = Find-OriginDoc 'requerimientos.md' -Optional
$entText = Read-Utf8 $entSource
$reqText = if ($reqSource) { Read-Utf8 $reqSource } else { $null }

$classification = $null
if ($reqText) { $classification = Get-Classification $reqText }
if (-not $classification) { $classification = Get-Classification $entText }
if (-not $classification) {
  $sinDato = [regex]::IsMatch($entText + "`n" + [string]$reqText, '(?i)clasificaci[oó]n[^\r\n]*no proporcionado')
  $detalle = if ($sinDato) { "dice 'No proporcionado'" } else { 'no la declaran' }
  Stop-Ingest "los documentos de origen no declaran la clasificacion Simple, Medio o Complejo ($detalle). No se inventa: corrigela en el documento de origen (linea 'Clasificacion: Simple|Medio|Complejo') y vuelve a ingerir." 1
}
if (-not $reqText -and $classification -ne 'Simple') {
  Stop-Ingest "no se encontro requerimientos.md en '$originDir': solo es opcional cuando la clasificacion es Simple (esta es $classification)." 2
}

$projectName = if ($reqText) { Get-Title $reqText } else { $null }
if (-not $projectName) { $projectName = Get-Title $entText }
if (-not $projectName) { $projectName = $ProjectSlug }
if (-not $ProjectId) { $ProjectId = "PRJ-$ProjectSlug" }

$pluginRoot = Split-Path -Parent $PSScriptRoot
$scaffold = Join-Path $PSScriptRoot 'project-scaffold.ps1'
if (-not (Test-Path $scaffold)) { Stop-Ingest "no existe '$scaffold'." 2 }
$scaffoldOut = & (Get-Process -Id $PID).Path -NoProfile -ExecutionPolicy Bypass -File $scaffold -ProjectDir $ProjectDir -ProjectSlug $ProjectSlug -ProjectId $ProjectId -ProjectName $projectName -Classification $classification 2>&1
if ($LASTEXITCODE -ne 0) { Stop-Ingest "project-scaffold fallo: $(($scaffoldOut | Out-String).Trim())" 2 }

$destDir = Join-Path $ProjectDir "bossdream_projects/$ProjectSlug"
$bibliaDir = Join-Path $destDir 'biblia'
New-Item -ItemType Directory -Force -Path $bibliaDir | Out-Null
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
if ($reqText) { [System.IO.File]::WriteAllText((Join-Path $bibliaDir 'requerimientos.md'), $reqText, $utf8NoBom) }
[System.IO.File]::WriteAllText((Join-Path $bibliaDir 'entendimiento.md'), $entText, $utf8NoBom)

$notasPath = Join-Path $bibliaDir 'notas.md'
if (-not (Test-Path $notasPath)) {
  Copy-Item (Join-Path $pluginRoot 'templates/_PROJECT_TEMPLATE/biblia/notas.md') $notasPath -Force
}

$projectJsonPath = Join-Path $destDir '.bossdream-project/project.json'
$project = Get-Content -Encoding utf8 $projectJsonPath -Raw | ConvertFrom-Json
$project.name = $projectName
$project.classification = $classification
$project | ConvertTo-Json -Depth 6 | Set-Content $projectJsonPath -Encoding utf8

$docs = if ($reqText) { 'biblia/requerimientos.md, biblia/entendimiento.md' } else { 'biblia/entendimiento.md (sin requerimientos.md: proyecto Simple)' }
Write-Output "project-ingest OK: '$ProjectSlug' ($classification) con $docs y biblia/notas.md. La biblia es de solo lectura: un cambio de alcance se corrige en el plugin de documentacion profesional y se vuelve a ingerir."
