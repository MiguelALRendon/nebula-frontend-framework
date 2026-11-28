$ErrorActionPreference = 'Stop'
Import-Module (Join-Path $PSScriptRoot 'plugin-paths.psm1')
$raw = [Console]::In.ReadToEnd()
$j = $null
$proj = $env:CLAUDE_PROJECT_DIR
if ($raw) { try { $j = $raw | ConvertFrom-Json; if ($j.cwd) { $proj = $j.cwd } } catch {} }
if (-not $proj) { $proj = (Get-Location).Path }
$proj = Get-ProjectRoot $proj

$activeProjectFile = Join-Path $proj '.claude/.active-project'
if (-not (Test-Path $activeProjectFile)) { exit 0 }
$slug = "$(Get-Content -Encoding utf8 $activeProjectFile -Raw)".Trim()
if (-not $slug) { exit 0 }

$dotDir = Join-Path $proj "bossdream_projects/$slug/.bossdream-project"
if (-not (Test-Path (Join-Path $dotDir 'project.json'))) { exit 0 }

function Stop-Sync([string]$Message) {
  [Console]::Error.WriteLine("project-sync: $Message")
  exit 1
}

$hostProjectDir = $env:CLAUDE_PROJECT_DIR
if (-not $hostProjectDir) { $hostProjectDir = $proj }
$found = Find-CanonicalPluginScriptsDir $hostProjectDir
if ($found.Status -eq 'Ambiguous') { Stop-Sync $found.Message }
$scriptsDir = if ($found.Status -eq 'Found') { $found.Dir } else { $PSScriptRoot }

$buildScript = Join-Path $scriptsDir 'traceability-build.ps1'
if (-not (Test-Path $buildScript)) {
  Stop-Sync "proyecto activo '$slug' pero no existe '$buildScript'. Corre /bossdream-sync para restaurar los scripts del proyecto."
}

$buildOutput = & (Get-Process -Id $PID).Path -NoProfile -ExecutionPolicy Bypass -File $buildScript -ProjectDir $proj -ProjectSlug $slug 2>&1
if ($LASTEXITCODE -ne 0) {
  Stop-Sync "traceability-build.ps1 fallo con codigo $LASTEXITCODE para '$slug': $(($buildOutput | Out-String).Trim())"
}
exit 0
