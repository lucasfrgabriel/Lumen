@echo off
echo Iniciando o backend Lumen...
cd /d "%~dp0src\back\lumen"
if exist "mvnw.cmd" (
    echo Usando Maven Wrapper...
    mvnw.cmd spring-boot:run
) else (
    echo Maven Wrapper não encontrado. Tentando usar Maven global...
    mvn spring-boot:run
)
pause
