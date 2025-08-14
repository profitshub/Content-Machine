@echo off
echo 🚀 Setting up Content Machine for Local Development (No Docker)...

echo.
echo 📦 Installing dependencies...
call npm install
if errorlevel 1 goto :error

cd apps\api
call npm install
if errorlevel 1 goto :error

cd ..\worker  
call npm install
if errorlevel 1 goto :error

cd ..\web
call npm install
if errorlevel 1 goto :error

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
echo 📝 Creating local development config...
echo # Local Development Configuration > .env.local
echo NODE_ENV=development >> .env.local
echo DATABASE_URL=sqlite:./dev.db >> .env.local
echo REDIS_URL=memory://localhost >> .env.local
echo QDRANT_URL=memory://localhost >> .env.local

echo.
echo ✅ Local setup complete! 
echo.
echo Next steps:
echo 1. Configure your .env file with API keys (minimum required):
echo    - OPENAI_API_KEY=your_key_here
echo    - HUGGINGFACE_API_KEY=your_key_here  
echo    - WP_URL=https://yourblog.com
echo    - WP_USERNAME=your_username
echo    - WP_APP_PASSWORD=your_app_password
echo.
echo 2. Run: npm run dev:local
echo 3. Open: http://localhost:3000
echo.
echo Note: This uses in-memory storage. For production, install Docker.
pause
goto :end

:error
echo ❌ Installation failed. Please check the error above.
pause

:end