@echo off
REM Script de Deploy Zenb ERP Frontend para Vercel (Windows)
REM Execute: deploy.bat

echo 🚀 Iniciando deploy do Zenb ERP Frontend...

REM Verifica se está no diretório correto
if not exist "package.json" (
    echo ❌ Erro: Execute este script na raiz do projeto
    exit /b 1
)

REM Faz build do projeto
echo 📦 Fazendo build do projeto...
call pnpm build:frontend

if %errorlevel% neq 0 (
    echo ❌ Erro no build do frontend
    exit /b 1
)

echo ✅ Build realizado com sucesso!

REM Navega para o diretório do frontend
cd packages/frontend

REM Verifica se está logado no Vercel
echo 🔐 Verificando login no Vercel...
vercel whoami >nul 2>&1

if %errorlevel% neq 0 (
    echo 📝 Faça login no Vercel primeiro:
    echo 1. Execute: vercel login
    echo 2. Acesse o link que aparecer
    echo 3. Faça login com sua conta
    echo 4. Execute este script novamente
    exit /b 1
)

REM Executa o deploy
echo 🌐 Fazendo deploy no Vercel...
vercel --prod

echo ✅ Deploy concluído!
echo 📋 Verifique o dashboard do Vercel para configurar as variáveis de ambiente
echo 🔗 URL do deploy: verifique o output acima
pause