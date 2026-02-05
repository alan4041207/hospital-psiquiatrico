#!/bin/bash

echo "============================================"
echo " SISTEMA HOSPITAL PSIQUIATRICO"
echo " Iniciando servicios..."
echo "============================================"
echo ""

# Verificar que existe el directorio backend
if [ ! -d "backend" ]; then
    echo "ERROR: Ejecuta este script desde la raiz del proyecto"
    exit 1
fi

# Iniciar Backend en segundo plano
echo "[1/2] Iniciando Backend..."
cd backend && npm run dev &
BACKEND_PID=$!

# Esperar a que el backend inicie
sleep 3

# Iniciar Frontend en segundo plano
echo "[2/2] Iniciando Frontend..."
cd ../frontend && npm run dev &
FRONTEND_PID=$!

echo ""
echo "============================================"
echo " Servicios iniciados correctamente"
echo "============================================"
echo ""
echo "URLs de acceso:"
echo "  Frontend: http://localhost:5173"
echo "  API:      http://localhost:3001/api"
echo "  Swagger:  http://localhost:3001/api-docs"
echo ""
echo "PIDs: Backend=$BACKEND_PID, Frontend=$FRONTEND_PID"
echo "Para detener: kill $BACKEND_PID $FRONTEND_PID"
echo ""

# Mantener script corriendo
wait
