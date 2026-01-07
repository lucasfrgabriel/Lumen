Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Adicionando coluna 'progresso' na tabela tarefas" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$sqlScript = Get-Content -Path "add_progresso_column.sql" -Raw

Write-Host "Executando script SQL via Docker..." -ForegroundColor Yellow
docker exec -i lumen-postgres psql -U lumen -d lumendb -c "$sqlScript"

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "Coluna 'progresso' adicionada com sucesso!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
} else {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Red
    Write-Host "ERRO ao adicionar coluna!" -ForegroundColor Red
    Write-Host "Verifique se o container Docker está rodando." -ForegroundColor Red
    Write-Host "========================================" -ForegroundColor Red
}

Write-Host ""
Write-Host "Pressione qualquer tecla para continuar..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
