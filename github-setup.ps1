# ThreatSight AI - GitHub Push (non-interactive)
$ErrorActionPreference = "Continue"
$ProjectDir = $PSScriptRoot
Set-Location $ProjectDir

Write-Host "`n=== ThreatSight AI - GitHub Setup ===`n" -ForegroundColor Cyan

# 1. Git init + commit
if (-not (Test-Path ".git")) {
    git init; git branch -M main
    Write-Host "[OK] Git repo initialised" -ForegroundColor Green
}
git add -A
$changes = git status --short
if ($changes) {
    git commit -m "feat: ThreatSight AI v2 - CTEM platform with AI, SQLite, JWT, NVD/KEV feed, scanners"
    Write-Host "[OK] Initial commit created" -ForegroundColor Green
} else {
    Write-Host "[OK] Nothing new to commit" -ForegroundColor Green
}

# 2. Try GitHub CLI first (fully automated)
if (Get-Command gh -ErrorAction SilentlyContinue) {
    Write-Host "`n[..] GitHub CLI found - creating repo..." -ForegroundColor Yellow
    $authOk = gh auth status 2>&1
    if ($LASTEXITCODE -ne 0) { gh auth login --web }
    gh repo create threatsight-ai --public --source=. --remote=origin --push
    if ($LASTEXITCODE -eq 0) {
        Write-Host "`n[SUCCESS] Live at: https://github.com/apurb512/threatsight-ai" -ForegroundColor Green
        Start-Process "https://github.com/apurb512/threatsight-ai"
    }
} else {
    # Fallback: HTTPS push
    Write-Host "`n[..] gh CLI not found - using HTTPS..." -ForegroundColor Yellow
    git remote remove origin 2>$null
    git remote add origin "https://github.com/apurb512/threatsight-ai.git"
    Write-Host "[..] Pushing... (A browser window may open for GitHub login)" -ForegroundColor Yellow
    git push -u origin main
    if ($LASTEXITCODE -eq 0) {
        Write-Host "`n[SUCCESS] Pushed!" -ForegroundColor Green
        Start-Process "https://github.com/apurb512/threatsight-ai"
    } else {
        Write-Host "`n[!] Create the repo first at: https://github.com/new" -ForegroundColor Red
        Write-Host "    Name it: threatsight-ai  (leave all checkboxes unchecked)" -ForegroundColor Yellow
        Start-Process "https://github.com/new"
        Read-Host "`nPress Enter after creating the repo, then re-run this script"
        git push -u origin main
    }
}

Write-Host ""
Read-Host "Press Enter to close"