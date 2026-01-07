@echo off
echo ========================================
echo Adicionando coluna 'progresso' na tabela tarefas
echo ========================================
echo.

:: Configuracoes do banco
set PGHOST=localhost
set PGPORT=5432
set PGDATABASE=lumendb
set PGUSER=lumen
set PGPASSWORD=password

:: Executar o script SQL
echo Executando script SQL...
psql -h %PGHOST% -p %PGPORT% -d %PGDATABASE% -U %PGUSER% -f add_progresso_column.sql

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo Coluna 'progresso' adicionada com sucesso!
    echo ========================================
) else (
    echo.
    echo ========================================
    echo ERRO ao adicionar coluna!
    echo ========================================
)

pause
