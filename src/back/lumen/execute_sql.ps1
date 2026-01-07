# Script PowerShell para executar SQL no PostgreSQL
Write-Host "=== Executando SQL no PostgreSQL ===" -ForegroundColor Green

# Função para executar comando SQL
function Execute-SQL {
    param($psqlPath, $sqlCommand)
    try {
        Write-Host "Executando: $sqlCommand" -ForegroundColor Yellow
        & $psqlPath -h localhost -U lumen -d lumendb -c $sqlCommand
        return $true
    } catch {
        Write-Host "Erro: $($_.Exception.Message)" -ForegroundColor Red
        return $false
    }
}

# Lista de comandos SQL
$sqlCommands = @(
    "ALTER TABLE tarefas ADD COLUMN IF NOT EXISTS obra_id INTEGER;",
    "UPDATE tarefas SET obra_id = (SELECT eo.obra_id FROM etapas_obra eo WHERE eo.id = tarefas.etapa_obra_id) WHERE etapa_obra_id IS NOT NULL AND obra_id IS NULL;",
    "ALTER TABLE tarefas ADD CONSTRAINT IF NOT EXISTS fk_tarefas_obra FOREIGN KEY (obra_id) REFERENCES obras(id);",
    "CREATE INDEX IF NOT EXISTS idx_tarefas_obra_id ON tarefas(obra_id);"
)

# Tentar encontrar psql
$psqlFound = $false
$psqlPath = ""

# Método 1: Tentar psql no PATH
try {
    $null = Get-Command psql -ErrorAction Stop
    $psqlPath = "psql"
    $psqlFound = $true
    Write-Host "psql encontrado no PATH" -ForegroundColor Green
} catch {
    Write-Host "psql não encontrado no PATH" -ForegroundColor Yellow
}

# Método 2: Tentar caminhos comuns
if (-not $psqlFound) {
    $commonPaths = @(
        "C:\Program Files\PostgreSQL\15\bin\psql.exe",
        "C:\Program Files\PostgreSQL\14\bin\psql.exe", 
        "C:\Program Files\PostgreSQL\13\bin\psql.exe",
        "C:\Program Files\PostgreSQL\12\bin\psql.exe",
        "C:\Program Files\PostgreSQL\11\bin\psql.exe"
    )
    
    foreach ($path in $commonPaths) {
        if (Test-Path $path) {
            $psqlPath = $path
            $psqlFound = $true
            Write-Host "PostgreSQL encontrado em: $path" -ForegroundColor Green
            break
        }
    }
}

# Executar SQL se psql foi encontrado
if ($psqlFound) {
    Write-Host "Executando comandos SQL..." -ForegroundColor Green
    
    $success = $true
    foreach ($sql in $sqlCommands) {
        if (-not (Execute-SQL -psqlPath $psqlPath -sqlCommand $sql)) {
            $success = $false
            break
        }
    }
    
    if ($success) {
        Write-Host "`n=== SQL EXECUTADO COM SUCESSO! ===" -ForegroundColor Green
        Write-Host "Agora reinicie o backend Spring Boot e teste o sistema." -ForegroundColor Green
    } else {
        Write-Host "`n=== ERRO AO EXECUTAR SQL ===" -ForegroundColor Red
    }
} else {
    Write-Host "`n=== PostgreSQL não encontrado ===" -ForegroundColor Red
    Write-Host "Execute manualmente no pgAdmin ou cliente PostgreSQL:" -ForegroundColor Yellow
    Write-Host ""
    foreach ($sql in $sqlCommands) {
        Write-Host $sql -ForegroundColor Cyan
    }
    Write-Host ""
    Write-Host "Ou instale PostgreSQL e adicione ao PATH do sistema." -ForegroundColor Yellow
}

Write-Host "`nPressione qualquer tecla para continuar..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")