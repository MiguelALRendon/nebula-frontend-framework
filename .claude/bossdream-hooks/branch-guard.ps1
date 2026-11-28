$ErrorActionPreference = 'Stop'
$raw = [Console]::In.ReadToEnd()
if (-not $raw) { exit 0 }
try { $j = $raw | ConvertFrom-Json } catch { exit 0 }
$cmd = [string]$j.tool_input.command
if (-not $cmd) { exit 0 }

$protected = @('dev', 'main', 'qa')
$guardedOps = @('commit', 'merge', 'rebase', 'push')

function Get-CurrentBranch([string]$Dir) {
  if (-not $Dir -or -not (Test-Path -LiteralPath $Dir)) { return $null }
  try {
    $b = & git -C $Dir rev-parse --abbrev-ref HEAD 2>$null
    if ($LASTEXITCODE -ne 0) { return $null }
    return ([string]$b).Trim()
  } catch { return $null }
}

function Get-RefName([string]$Token) {
  $t = $Token.Trim('"', "'").TrimStart('+')
  if ($t.Contains(':')) { $t = $t.Substring($t.LastIndexOf(':') + 1) }
  if ($t.StartsWith('refs/heads/')) { $t = $t.Substring(11) }
  return $t
}

function Write-Decision([string]$Decision, [string]$Reason) {
  (@{ hookSpecificOutput = @{ hookEventName = 'PreToolUse'; permissionDecision = $Decision; permissionDecisionReason = $Reason } } | ConvertTo-Json -Compress -Depth 5)
  exit 0
}

function Deny([string]$Op, [string]$Branch) {
  Write-Decision 'deny' "Control de ramas de BossDream: la IA no hace $Op en $Branch. Empujar todas las ramas a la vez no puede autorizarse como una sola operacion: indica la rama concreta."
}

function Ask([string]$Op, [string]$Branch) {
  if ($Branch -eq 'dev') {
    Write-Decision 'ask' "Control de ramas de BossDream: $Op en dev requiere tu autorizacion. dev es el tope de lo que el agente puede tocar por su cuenta; confirma para que lo haga."
  }
  Write-Decision 'ask' "Control de ramas de BossDream: $Op en $Branch afecta una rama de entrega. Autoriza solo si quieres explicitamente esta operacion en $Branch; si dudas, rechaza y trabaja en dev."
}

$baseDir = [string]$j.cwd
if (-not $baseDir) { $baseDir = $env:CLAUDE_PROJECT_DIR }
if (-not $baseDir) { $baseDir = (Get-Location).Path }
$branch = Get-CurrentBranch $baseDir

$segments = [regex]::Split($cmd, '&&|\|\||;|\||\r?\n')
foreach ($seg in $segments) {
  $s = $seg.Trim()
  if (-not $s) { continue }

  if ($s -match '^gh\s+pr\s+merge\b') { Ask 'el merge de un pull request' 'dev, main o qa' }

  if ($s -notmatch '^git\b') { continue }
  $tokens = @($s -split '\s+' | Where-Object { $_ })
  $i = 1
  $dir = $baseDir
  while ($i -lt $tokens.Count -and $tokens[$i].StartsWith('-')) {
    if ($tokens[$i] -ceq '-C' -and ($i + 1) -lt $tokens.Count) { $dir = $tokens[$i + 1].Trim('"', "'"); $i += 2; continue }
    if ($tokens[$i] -ceq '-c' -and ($i + 1) -lt $tokens.Count) { $i += 2; continue }
    $i++
  }
  if ($i -ge $tokens.Count) { continue }
  $sub = $tokens[$i]
  $rest = @()
  if (($i + 1) -lt $tokens.Count) { $rest = @($tokens[($i + 1)..($tokens.Count - 1)]) }
  $current = $branch
  if ($dir -ne $baseDir) { $current = Get-CurrentBranch $dir }

  if ($sub -eq 'checkout' -or $sub -eq 'switch') {
    if ($rest -contains '--') { continue }
    $targets = @($rest | Where-Object { -not $_.StartsWith('-') })
    $creating = @($rest | Where-Object { $_ -in @('-b', '-B', '-c', '-C') }).Count -gt 0
    if ($targets.Count -gt 0) {
      $name = Get-RefName $targets[0]
      & git -C $dir show-ref --verify --quiet "refs/heads/$name" 2>$null
      if ($creating -or $LASTEXITCODE -eq 0 -or ($protected -contains $name)) { $branch = $name }
    }
    continue
  }

  if ($guardedOps -notcontains $sub) { continue }

  if ($sub -eq 'push') {
    if (@($rest | Where-Object { $_ -in @('--all', '--mirror') }).Count -gt 0) { Deny 'push' 'todas las ramas, incluidas dev, main y qa' }
    $positional = @($rest | Where-Object { -not $_.StartsWith('-') })
    $refs = @()
    if ($positional.Count -gt 1) { $refs = @($positional[1..($positional.Count - 1)]) }
    foreach ($r in $refs) {
      $name = Get-RefName $r
      if ($name -eq 'HEAD') { $name = $current }
      if ($name -and ($protected -contains $name)) { Ask 'push' $name }
    }
    if ($refs.Count -eq 0 -and $current -and ($protected -contains $current)) { Ask 'push' $current }
    continue
  }

  if ($current -and ($protected -contains $current)) { Ask $sub $current }
}
exit 0
