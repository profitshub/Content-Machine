@echo off
echo 🚀 Setting up Content Machine...

echo.
echo 📦 Installing root dependencies...
call npm install

echo.
echo 📦 Installing API dependencies...
cd apps\api
call npm install
cd ..\..

echo.
echo 📦 Installing Worker dependencies...
cd apps\worker  
call npm install
cd ..\..

echo.
echo 📦 Installing Web dependencies...
cd apps\web
call npm install
cd ..\..

echo.
echo 📁 Creating required directories...
mkdir temp\images 2>nul
mkdir logs 2>nul
mkdir apps\api\logs 2>nul
mkdir apps\worker\logs 2>nul

echo.
echo 📄 Setting up environment file...
if not exist .env (
    copy .env.example .env
    echo ⚠️  Please configure your .env file with API keys
) else (
    echo ✅ .env file already exists
)

echo.
echo ✅ Setup complete! 
echo.
echo Next steps:
echo 1. Configure your .env file with API keys
echo 2. Run: npm run docker:up
echo 3. Run: npm run dev
echo 4. Open: http://localhost:3000
echo.
pause