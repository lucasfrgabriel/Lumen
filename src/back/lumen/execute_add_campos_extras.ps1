# Script PowerShell para executar as migrações de adição de campos

Write-Host "Executando migração: Adicionar campos extras em Cliente..." -ForegroundColor Cyan

# Configurações do banco - ajuste conforme necessário
$DB_HOST = "localhost"
$DB_PORT = "5432"
$DB_NAME = "lumen"
$DB_USER = "postgres"

# Executar migração de Cliente
Write-Host "Adicionando campos em clientes..." -ForegroundColor Yellow
$env:PGPASSWORD = Read-Host "Digite a senha do PostgreSQL" -AsSecureString | ConvertFrom-SecureString
psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f "add_cliente_campos_extras.sql"

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Campos de Cliente adicionados com sucesso!" -ForegroundColor Green
} else {
    Write-Host "✗ Erro ao adicionar campos de Cliente" -ForegroundColor Red
    exit 1
}

# Executar migração de Obra
Write-Host "Adicionando campos em obras..." -ForegroundColor Yellow
psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f "add_obra_campos_extras.sql"

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Campos de Obra adicionados com sucesso!" -ForegroundColor Green
} else {
    Write-Host "✗ Erro ao adicionar campos de Obra" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "✓✓✓ Todas as migrações foram executadas com sucesso! ✓✓✓" -ForegroundColor Green
Write-Host ""
Write-Host "Próximo passo: Reinicie o backend para que as alterações tenham efeito." -ForegroundColor Cyan
