$ErrorActionPreference = "Stop"

$container = docker compose --env-file .env.docker ps -q frontend
if (-not $container) { throw "Frontend container is not running." }

New-Item -ItemType Directory -Force .\backups | Out-Null

$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$file = "worksphere-$timestamp.sqlite"
$destination = Join-Path (Resolve-Path .\backups) $file

docker exec $container node -e "const Database=require('better-sqlite3'); const db=new Database('/app/.data/worksphere.db'); db.backup('/tmp/worksphere-backup.sqlite').then(()=>{db.close();console.log('Backup created')}).catch(e=>{console.error(e);process.exit(1)})"

if ($LASTEXITCODE -ne 0) { throw "Database backup failed." }

docker cp "${container}:/tmp/worksphere-backup.sqlite" $destination

if ($LASTEXITCODE -ne 0) { throw "Backup copy failed." }

Write-Host "Backup saved: $destination"
Get-Item $destination | Select-Object Name,Length,LastWriteTime
