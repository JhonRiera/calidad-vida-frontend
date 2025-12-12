@echo off
echo ====================================
echo  INICIANDO APLICACION ANGULAR
echo ====================================

echo 1. Limpiando contenedores viejos...
docker-compose down 2>nul

echo 2. Construyendo imagen...
docker-compose build

echo 3. Iniciando aplicacion...
echo.
echo ====================================
echo  ACCESO: http://localhost:4200
echo ====================================
echo.

docker-compose up