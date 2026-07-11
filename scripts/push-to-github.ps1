# One-click push to GitHub (ErosDika/health-app)
# Run in PowerShell: .\scripts\push-to-github.ps1

$ErrorActionPreference = "Stop"
Set-Location (Split-Path $PSScriptRoot -Parent)

$repoUrl = "https://github.com/ErosDika/health-app.git"
$gitName = "ErosDika"
$gitEmail = "ErosDika@users.noreply.github.com"

Write-Host "Checking GitHub login..." -ForegroundColor Cyan
git credential-manager github login 2>$null

if (-not (git remote get-url origin 2>$null)) {
  git remote add origin $repoUrl
} else {
  git remote set-url origin $repoUrl
}

Write-Host "Fetching remote..." -ForegroundColor Cyan
git fetch origin

$hasRemoteMain = git rev-parse --verify origin/main 2>$null
if ($LASTEXITCODE -eq 0) {
  $hasMerge = git merge-base --is-ancestor origin/main HEAD 2>$null
  if ($LASTEXITCODE -ne 0) {
    Write-Host "Merging remote README with local project..." -ForegroundColor Cyan
    git -c "user.name=$gitName" -c "user.email=$gitEmail" pull origin main --allow-unrelated-histories --no-edit
  }
}

Write-Host "Pushing to $repoUrl ..." -ForegroundColor Cyan
git push -u origin main

if ($LASTEXITCODE -eq 0) {
  Write-Host "`nDone! Repo: https://github.com/ErosDika/health-app" -ForegroundColor Green
} else {
  Write-Host "`nPush failed." -ForegroundColor Red
  Write-Host "Sign into GitHub as ErosDika when prompted, or add ErosDika12 as a collaborator with Write access." -ForegroundColor Yellow
}
