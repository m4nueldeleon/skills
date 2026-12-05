# Instalador del kit de edición para Windows. Solo deja Node listo y llama a instalar.mjs con las mismas opciones;
# toda la lógica vive allá. Uso (PowerShell):
#   powershell -ExecutionPolicy Bypass -File instalar.ps1 --equipo "$env:USERPROFILE\Downloads\equipo.json" [--revisar]
# Compatible con PowerShell 5.1 (sin ?? ni ?. ni &&). Guardado en UTF-8 CON BOM a propósito: sin BOM, PowerShell 5.1
# lo lee como ANSI y rompe los acentos. Nada pide ni guarda contraseñas o llaves.
$ErrorActionPreference = 'Stop'
try { [Console]::OutputEncoding = [System.Text.Encoding]::UTF8 } catch { }
$Dir = Split-Path -Parent $MyInvocation.MyCommand.Path
$NodeMin = 20
$Revisar = $args -contains '--revisar'

function Version-Node([string]$exe) {
  try { $v = & $exe -p "process.versions.node.split('.')[0]" 2>$null; return [int]$v } catch { return 0 }
}

function Cargar-Rutas {
  # Suma al PATH de esta ventana lo que winget acaba de registrar (Machine y User), sin perder nada.
  $todas = @($env:Path -split ';') + @(([Environment]::GetEnvironmentVariable('Path', 'Machine')) -split ';') + @(([Environment]::GetEnvironmentVariable('Path', 'User')) -split ';')
  $env:Path = (($todas | Where-Object { $_ }) | Select-Object -Unique) -join ';'
}

function Encontrar-Node {
  Cargar-Rutas
  $candidatos = @()
  $c = Get-Command node -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
  if ($c) { $candidatos += $c.Source }
  $candidatos += (Join-Path $env:ProgramFiles 'nodejs\node.exe')
  foreach ($x in $candidatos) {
    if ($x -and (Test-Path -LiteralPath $x) -and ((Version-Node $x) -ge $NodeMin)) { return $x }
  }
  return $null
}

$node = Encontrar-Node
if (-not $node) {
  if ($Revisar) { Write-Host "  … Falta Node $NodeMin o más nuevo (al instalar se pone solo con winget)."; exit 3 }
  if (-not (Get-Command winget -ErrorAction SilentlyContinue)) {
    Write-Host '  ✗ Falta winget: abre la Microsoft Store, actualiza «App Installer» (Instalador de aplicación) y corre esto otra vez.'
    exit 1
  }
  Write-Host '  · Instalando Node.js LTS con winget…'
  & winget install --id OpenJS.NodeJS.LTS -e --source winget --silent --accept-source-agreements --accept-package-agreements --disable-interactivity | Out-Host
  $node = Encontrar-Node
  if (-not $node) { Write-Host '  ✗ No pude instalar Node. Bájalo de nodejs.org (versión LTS), instálalo y corre esto otra vez.'; exit 1 }
}

& $node (Join-Path $Dir 'instalar.mjs') @args
exit $LASTEXITCODE
