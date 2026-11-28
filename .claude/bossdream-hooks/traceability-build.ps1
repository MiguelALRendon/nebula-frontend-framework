param(
  [string]$ProjectDir = $env:CLAUDE_PROJECT_DIR,
  [Parameter(Mandatory=$true)][string]$ProjectSlug
)
$ErrorActionPreference = 'Stop'

if (-not $ProjectDir) { $ProjectDir = (Get-Location).Path }
$destDir = Join-Path $ProjectDir "bossdream_projects/$ProjectSlug"
$reqPath = Join-Path $destDir 'biblia/requerimientos.md'
$dotDir = Join-Path $destDir '.bossdream-project'
$casosDir = Join-Path $destDir 'tests/cases'
$cachePath = Join-Path $dotDir 'traceability-cache.json'

function Get-TraceabilityInputFiles {
  $files = @()
  if (Test-Path $reqPath) { $files += Get-Item $reqPath }
  if (Test-Path $casosDir) { $files += Get-ChildItem -Path $casosDir -Filter 'TC-*.md' -File }
  return $files
}

function Get-AggregateSignature($files) {
  $sb = [System.Text.StringBuilder]::new()
  foreach ($f in ($files | Sort-Object FullName)) {
    [void]$sb.Append($f.FullName).Append('|').Append($f.LastWriteTimeUtc.Ticks).Append('|').Append($f.Length).Append("`n")
  }
  $bytes = [System.Text.Encoding]::UTF8.GetBytes($sb.ToString())
  $hash = [System.Security.Cryptography.SHA256]::Create().ComputeHash($bytes)
  return [System.BitConverter]::ToString($hash) -replace '-', ''
}

$preSignature = Get-AggregateSignature (Get-TraceabilityInputFiles)
if (Test-Path $cachePath) {
  $cache = Get-Content -Encoding utf8 $cachePath -Raw | ConvertFrom-Json
  if ($cache.signature -eq $preSignature) {
    Write-Output "traceability-build: sin cambios detectados (cache hit) - no reconstruido."
    exit 0
  }
}

$idIndex = @{}

function Find-NodeById($node, [string]$Id) {
  if ($idIndex.ContainsKey($Id)) { return $idIndex[$Id] }
  if ($null -eq $node) { return $null }
  if ($node -is [PSCustomObject]) {
    foreach ($prop in $node.PSObject.Properties) {
      if ($prop.Name -eq $Id) { $idIndex[$Id] = $prop.Value; return $prop.Value }
      $found = Find-NodeById $prop.Value $Id
      if ($found) { $idIndex[$Id] = $found; return $found }
    }
  }
  return $null
}

$tree = [PSCustomObject]@{}
$curEpic = $null
$curFeature = $null
$curUs = $null

if (Test-Path $reqPath) {
  $lines = [System.IO.File]::ReadAllLines($reqPath, [System.Text.Encoding]::UTF8)
  foreach ($line in $lines) {

    if ($line -match '\*\*EPIC-(?!\d{4}-\d)(\d+[\w-]*)') {
      $epicId = "EPIC-$($Matches[1])"
      if (-not ($tree.PSObject.Properties.Name -contains 'epics')) { $tree | Add-Member -NotePropertyName 'epics' -NotePropertyValue ([PSCustomObject]@{}) }
      if (-not ($tree.epics.PSObject.Properties.Name -contains $epicId)) {
        $tree.epics | Add-Member -NotePropertyName $epicId -NotePropertyValue ([PSCustomObject]@{ features = [PSCustomObject]@{} })
      }
      $idIndex[$epicId] = $tree.epics.$epicId
      $curEpic = $epicId; $curFeature = $null; $curUs = $null
      continue
    }

    if ($line -match '\*\*FEAT-(\d+[\w-]*)') {
      $featId = "FEAT-$($Matches[1])"
      if ($curEpic) {
        if (-not ($tree.epics.$curEpic.features.PSObject.Properties.Name -contains $featId)) {
          $tree.epics.$curEpic.features | Add-Member -NotePropertyName $featId -NotePropertyValue ([PSCustomObject]@{ stories = [PSCustomObject]@{} })
        }
        $idIndex[$featId] = $tree.epics.$curEpic.features.$featId
      } else {
        if (-not ($tree.PSObject.Properties.Name -contains 'features')) { $tree | Add-Member -NotePropertyName 'features' -NotePropertyValue ([PSCustomObject]@{}) }
        if (-not ($tree.features.PSObject.Properties.Name -contains $featId)) {
          $tree.features | Add-Member -NotePropertyName $featId -NotePropertyValue ([PSCustomObject]@{ stories = [PSCustomObject]@{} })
        }
        $idIndex[$featId] = $tree.features.$featId
      }
      $curFeature = $featId; $curUs = $null
      continue
    }

    if ($line -match '^#+\s*US-(\d+[\w-]*)') {
      $usId = "US-$($Matches[1])"
      $storiesParent = $null
      if ($curFeature -and $curEpic) { $storiesParent = $tree.epics.$curEpic.features.$curFeature.stories }
      elseif ($curFeature) { $storiesParent = $tree.features.$curFeature.stories }
      else {
        if (-not ($tree.PSObject.Properties.Name -contains 'stories')) { $tree | Add-Member -NotePropertyName 'stories' -NotePropertyValue ([PSCustomObject]@{}) }
        $storiesParent = $tree.stories
      }
      if (-not ($storiesParent.PSObject.Properties.Name -contains $usId)) {
        $storiesParent | Add-Member -NotePropertyName $usId -NotePropertyValue ([PSCustomObject]@{ acceptanceCriteria = @(); tests = @() })
      }
      $idIndex[$usId] = $storiesParent.$usId
      $curUs = $usId
      continue
    }

    if ($curUs -and $line -match 'AC-(\d+\.\d+)') {
      $usNode = Find-NodeById $tree $curUs
      if ($usNode) {
        foreach ($m in [regex]::Matches($line, 'AC-(\d+\.\d+)')) {
          $acId = "AC-$($m.Groups[1].Value)"
          $existing = @($usNode.acceptanceCriteria)
          if ($existing -notcontains $acId) { $usNode.acceptanceCriteria = @($existing + $acId) }
        }
      }
    }
  }
}

$tcPassed = @{}
if (Test-Path $casosDir) {
  foreach ($f in Get-ChildItem -Path $casosDir -Filter 'TC-*.md' -File) {
    $tcId = [System.IO.Path]::GetFileNameWithoutExtension($f.Name)
    $text = [System.IO.File]::ReadAllText($f.FullName, [System.Text.Encoding]::UTF8)
    if ($text -match 'US-(\d+[\w-]*)') {
      $usId = "US-$($Matches[1])"
      $usNode = Find-NodeById $tree $usId
      if ($usNode) {
        if (-not ($usNode.PSObject.Properties.Name -contains 'tests')) {
          $usNode | Add-Member -NotePropertyName 'tests' -NotePropertyValue @()
        }
        $existing = @($usNode.tests)
        if ($existing -notcontains $tcId) { $usNode.tests = @($existing + $tcId) }
      }
    }
    # [char]0x00f3 en vez de la o con tilde literal: el .ps1 se lee sin BOM en Windows PowerShell 5.1 y corrompe literales no-ASCII
    if ($text -match '\*\*Estado\*\*\s*\|\s*([^|]+?)\s*\|') {
      $tcPassed[$tcId] = [bool]($Matches[1] -match ('^Pas(o|' + [char]0x00f3 + ')\b'))
    }
  }
}

# El estado de cada US y el resultado de cada TC viven solo en traceability.json; la biblia es de solo lectura.
$tcResults = [ordered]@{}
foreach ($tcId in ($tcPassed.Keys | Sort-Object)) { $tcResults[$tcId] = if ($tcPassed[$tcId]) { 'Paso' } else { 'No paso' } }
$tree | Add-Member -NotePropertyName 'testCases' -NotePropertyValue ([PSCustomObject]$tcResults) -Force

function Set-StoryStates($node) {
  if ($null -eq $node -or $node -isnot [PSCustomObject]) { return }
  foreach ($prop in $node.PSObject.Properties) {
    $child = $prop.Value
    if ($child -isnot [PSCustomObject]) { continue }
    if ($child.PSObject.Properties.Name -contains 'acceptanceCriteria') {
      $tcIds = @($child.tests)
      $implemented = $tcIds.Count -gt 0
      foreach ($tcId in $tcIds) {
        if (-not ($tcPassed.ContainsKey($tcId) -and $tcPassed[$tcId])) { $implemented = $false; break }
      }
      $child | Add-Member -NotePropertyName 'estado' -NotePropertyValue $(if ($implemented) { 'Implementado' } else { 'Definido' }) -Force
    } else {
      Set-StoryStates $child
    }
  }
}
Set-StoryStates $tree

New-Item -ItemType Directory -Force -Path $dotDir | Out-Null
$tree | ConvertTo-Json -Depth 12 | Set-Content (Join-Path $dotDir 'traceability.json') -Encoding utf8

$postSignature = Get-AggregateSignature (Get-TraceabilityInputFiles)
(@{ signature = $postSignature } | ConvertTo-Json -Compress) | Set-Content $cachePath -Encoding utf8

Write-Output "traceability-build OK: reconstruido desde biblia/requerimientos.md + tests/cases/*.md (nunca a mano - el JSON es cache derivado; la biblia no se modifica)."
