@echo off
echo Executando script para adicionar colunas data_inicio e data_fim na tabela obras...

REM Configurações do banco de dados
set DB_HOST=localhost
set DB_PORT=5432
set DB_NAME=lumen
set DB_USER=postgres
set DB_PASSWORD=postgres

REM Executar o script SQL
psql -h %DB_HOST% -p %DB_PORT% -U %DB_USER% -d %DB_NAME% -f add_data_inicio_fim_obras.sql

echo.
echo Script executado! Verifique se não houve erros acima.
pause