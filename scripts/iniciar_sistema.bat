@echo off
echo ============================================
echo  SISTEMA HOSPITAL PSIQUIATRICO
echo  Iniciando servicios...
echo ============================================
echo.

REM Verificar que existe el directorio backend
if not exist "backend" (
    echo ERROR: Ejecuta este script desde la raiz del proyecto
    pause
    exit /b 1
)

echo [1/2] Iniciando Backend...
start "Backend - Hospital Psiquiatrico" cmd /k "cd backend && npm run dev"

echo [2/2] Iniciando Frontend...
timeout /t 3 /nobreak > nul
start "Frontend - Hospital Psiquiatrico" cmd /k "cd frontend && npm run dev"

echo.
echo ============================================
echo  Servicios iniciados correctamente
echo ============================================
echo.
echo URLs de acceso:
echo   Frontend: http://localhost:5173
echo   API:      http://localhost:3001/api
echo   Swagger:  http://localhost:3001/api-docs
echo.
echo Presiona cualquier tecla para cerrar esta ventana...
pause > nul
