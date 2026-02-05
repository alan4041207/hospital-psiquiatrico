@echo off
echo ============================================
echo  VERIFICACION DEL SISTEMA
echo  Hospital Psiquiatrico
echo ============================================
echo.

echo [1/5] Verificando Node.js...
node --version
if %errorlevel% neq 0 (
    echo ERROR: Node.js no esta instalado
    goto :error
)

echo.
echo [2/5] Verificando npm...
npm --version
if %errorlevel% neq 0 (
    echo ERROR: npm no esta instalado
    goto :error
)

echo.
echo [3/5] Verificando PostgreSQL...
pg_isready -h localhost -p 5432
if %errorlevel% neq 0 (
    echo ADVERTENCIA: PostgreSQL no esta corriendo o no esta instalado
)

echo.
echo [4/5] Verificando MongoDB...
mongosh --eval "db.runCommand({ping:1})" --quiet 2>nul
if %errorlevel% neq 0 (
    echo ADVERTENCIA: MongoDB no esta corriendo o no esta instalado
)

echo.
echo [5/5] Verificando dependencias del proyecto...
if exist "backend\node_modules" (
    echo Backend: Dependencias instaladas
) else (
    echo Backend: Ejecuta 'npm install' en el directorio backend
)

if exist "frontend\node_modules" (
    echo Frontend: Dependencias instaladas
) else (
    echo Frontend: Ejecuta 'npm install' en el directorio frontend
)

echo.
echo ============================================
echo  Verificacion completada
echo ============================================
goto :end

:error
echo.
echo Se encontraron errores. Por favor revisa la instalacion.

:end
echo.
pause
