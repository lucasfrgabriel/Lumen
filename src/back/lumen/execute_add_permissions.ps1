# Script para adicionar tabela de permissões de usuários
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$sqlFile = Join-Path $scriptDir "add_usuario_permissions.sql"

# Configurações do banco de dados
$dbHost = "localhost"
$dbPort = "3306"
$dbName = "lumen_db"
$dbUser = "root"
$dbPassword = ""

Write-Host "Executando script SQL para adicionar permissões de usuários..." -ForegroundColor Cyan

# Executar o arquivo SQL usando mysql
$mysqlCmd = "mysql -h $dbHost -P $dbPort -u $dbUser"
if ($dbPassword) {
    $mysqlCmd += " -p$dbPassword"
}
$mysqlCmd += " $dbName < `"$sqlFile`""

Write-Host "Comando: $mysqlCmd" -ForegroundColor Gray

try {
    Invoke-Expression $mysqlCmd
    Write-Host "Script executado com sucesso!" -ForegroundColor Green
} catch {
    Write-Host "Erro ao executar script: $_" -ForegroundColor Red
}

Write-Host "Pressione qualquer tecla para continuar..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
