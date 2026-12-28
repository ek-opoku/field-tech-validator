param(
    [ValidateSet('dev', 'preview', 'production')]
    [string]$Mode = 'dev'
)

$ErrorActionPreference = 'Stop'
$frontendPath = Join-Path $PSScriptRoot 'frontend'
if (-not (Get-Command npm.cmd -ErrorAction SilentlyContinue)) {
    throw 'Install Node.js 22.12 or later, then reopen PowerShell.'
}
if (-not (Test-Path -LiteralPath (Join-Path $frontendPath 'node_modules'))) {
    throw 'Dependencies are missing. Run npm ci inside the frontend folder first.'
}
Push-Location -LiteralPath $frontendPath
try {
    if ($Mode -eq 'dev') {
        Write-Host 'FieldTech Pro development preview: http://127.0.0.1:5173'
        Write-Host 'Changes update automatically. Use preview mode to test offline loading.'
        & npm.cmd run dev
    } else {
        $buildScript = if ($Mode -eq 'production') { 'build' } else { 'build:practice' }
        & npm.cmd run $buildScript
        if ($LASTEXITCODE -ne 0) { throw 'Build failed. Preview was not started.' }
        Write-Host 'FieldTech Pro built preview: http://127.0.0.1:4173'
        Write-Host 'Keep this terminal open. Press Ctrl+C to stop.'
        & npm.cmd run preview
    }
    if ($LASTEXITCODE -ne 0) { throw 'The development server stopped with an error. Check the output above.' }
} finally {
    Pop-Location
}
