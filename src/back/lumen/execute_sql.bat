@echo off
echo Tentando executar SQL no PostgreSQL...

REM Método 1: Tentar psql se estiver no PATH
psql --version >nul 2>&1
if %errorlevel% == 0 (
    echo psql encontrado no PATH
    echo Executando SQL...
    psql -h localhost -U lumen -d lumendb -c "ALTER TABLE tarefas ADD COLUMN IF NOT EXISTS obra_id INTEGER;"
    psql -h localhost -U lumen -d lumendb -c "UPDATE tarefas SET obra_id = (SELECT eo.obra_id FROM etapas_obra eo WHERE eo.id = tarefas.etapa_obra_id) WHERE etapa_obra_id IS NOT NULL AND obra_id IS NULL;"
    psql -h localhost -U lumen -d lumendb -c "ALTER TABLE tarefas ADD CONSTRAINT IF NOT EXISTS fk_tarefas_obra FOREIGN KEY (obra_id) REFERENCES obras(id);"
    psql -h localhost -U lumen -d lumendb -c "CREATE INDEX IF NOT EXISTS idx_tarefas_obra_id ON tarefas(obra_id);"
    echo SQL executado com sucesso!
    goto :end
)

REM Método 2: Tentar caminhos comuns do PostgreSQL
set "psql_paths=C:\Program Files\PostgreSQL\15\bin\psql.exe C:\Program Files\PostgreSQL\14\bin\psql.exe C:\Program Files\PostgreSQL\13\bin\psql.exe C:\Program Files\PostgreSQL\12\bin\psql.exe"

for %%p in (%psql_paths%) do (
    if exist "%%p" (
        echo Encontrado PostgreSQL em: %%p
        echo Executando SQL...
        "%%p" -h localhost -U lumen -d lumendb -c "ALTER TABLE tarefas ADD COLUMN IF NOT EXISTS obra_id INTEGER;"
        "%%p" -h localhost -U lumen -d lumendb -c "UPDATE tarefas SET obra_id = (SELECT eo.obra_id FROM etapas_obra eo WHERE eo.id = tarefas.etapa_obra_id) WHERE etapa_obra_id IS NOT NULL AND obra_id IS NULL;"
        "%%p" -h localhost -U lumen -d lumendb -c "ALTER TABLE tarefas ADD CONSTRAINT IF NOT EXISTS fk_tarefas_obra FOREIGN KEY (obra_id) REFERENCES obras(id);"
        "%%p" -h localhost -U lumen -d lumendb -c "CREATE INDEX IF NOT EXISTS idx_tarefas_obra_id ON tarefas(obra_id);"
        echo SQL executado com sucesso!
        goto :end
    )
)

REM Método 3: Instruções manuais
echo.
echo PostgreSQL nao encontrado automaticamente.
echo.
echo Execute manualmente no pgAdmin ou cliente PostgreSQL:
echo.
echo ALTER TABLE tarefas ADD COLUMN IF NOT EXISTS obra_id INTEGER;
echo UPDATE tarefas SET obra_id = (SELECT eo.obra_id FROM etapas_obra eo WHERE eo.id = tarefas.etapa_obra_id) WHERE etapa_obra_id IS NOT NULL AND obra_id IS NULL;
echo ALTER TABLE tarefas ADD CONSTRAINT IF NOT EXISTS fk_tarefas_obra FOREIGN KEY (obra_id) REFERENCES obras(id);
echo CREATE INDEX IF NOT EXISTS idx_tarefas_obra_id ON tarefas(obra_id);
echo.
echo Ou instale PostgreSQL e adicione ao PATH do sistema.

:end
pause
