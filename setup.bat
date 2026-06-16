@echo off
echo.
echo  ████████╗██╗  ██╗██████╗ ███████╗ █████╗ ████████╗
echo     ██╔══╝██║  ██║██╔══██╗██╔════╝██╔══██╗╚══██╔══╝
echo     ██║   ███████║██████╔╝█████╗  ███████║   ██║   
echo     ██║   ██╔══██║██╔══██╗██╔══╝  ██╔══██║   ██║   
echo     ██║   ██║  ██║██║  ██║███████╗██║  ██║   ██║   
echo     ╚═╝   ╚═╝  ╚═╝╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝   ╚═╝   
echo  SIGHT AI — CTEM Platform Setup
echo.

echo [1/4] Installing root dependencies...
call npm install
if %errorlevel% neq 0 ( echo ERROR: npm install failed & pause & exit /b 1 )

echo [2/4] Installing frontend dependencies...
cd frontend
call npm install
if %errorlevel% neq 0 ( echo ERROR: frontend npm install failed & pause & exit /b 1 )
cd ..

echo [3/4] Installing backend dependencies...
cd backend
call npm install
if %errorlevel% neq 0 ( echo ERROR: backend npm install failed & pause & exit /b 1 )
cd ..

echo [4/4] Setting up .env file...
if not exist "backend\.env" (
  copy "backend\.env.example" "backend\.env"
  echo.
  echo  *** ACTION REQUIRED ***
  echo  Edit backend\.env and add your OpenAI API key to enable AI features.
  echo  The platform works without it using mock data.
  echo.
)

echo.
echo  Setup complete! Run: start-dev.bat
echo.
pause
