# Script para popular a tabela de itens no banco de dados PostgreSQL

$env:PGPASSWORD = "postdba"
$dbHost = "localhost"
$dbPort = "5432"
$dbName = "lumen"
$dbUser = "postgres"
$sqlFile = "populate_itens.sql"

Write-Host "Populando tabela de itens no banco de dados Lumen..." -ForegroundColor Cyan

# Verificar se o psql está disponível
$psqlPath = Get-Command psql -ErrorAction SilentlyContinue
if (-not $psqlPath) {
    Write-Host "ERRO: psql não encontrado no PATH. Certifique-se de que o PostgreSQL está instalado." -ForegroundColor Red
    exit 1
}

# Verificar se o arquivo SQL existe
if (-not (Test-Path $sqlFile)) {
    Write-Host "ERRO: Arquivo $sqlFile não encontrado." -ForegroundColor Red
    exit 1
}

# Executar o script SQL
try {
    psql -h $dbHost -p $dbPort -U $dbUser -d $dbName -f $sqlFile
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "`nItens populados com sucesso!" -ForegroundColor Green
    } else {
        Write-Host "`nErro ao executar script SQL." -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "`nErro ao conectar ao banco de dados: $_" -ForegroundColor Red
    exit 1
}

Write-Host "`nVerificando itens cadastrados..." -ForegroundColor Cyan
$env:PGPASSWORD = "postdba"
psql -h $dbHost -p $dbPort -U $dbUser -d $dbName -c "SELECT COUNT(*) as total_itens FROM itens;"

Write-Host "`nConcluído!" -ForegroundColor Green
