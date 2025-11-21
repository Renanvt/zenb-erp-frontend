#!/bin/bash

# Script de Deploy Zenb ERP Frontend para Vercel
# Execute: ./deploy.sh

echo "🚀 Iniciando deploy do Zenb ERP Frontend..."

# Verifica se está no diretório correto
if [ ! -f "package.json" ]; then
    echo "❌ Erro: Execute este script na raiz do projeto"
    exit 1
fi

# Faz build do projeto
echo "📦 Fazendo build do projeto..."
pnpm build:frontend

if [ $? -ne 0 ]; then
    echo "❌ Erro no build do frontend"
    exit 1
fi

echo "✅ Build realizado com sucesso!"

# Navega para o diretório do frontend
cd packages/frontend

# Verifica se está logado no Vercel
echo "🔐 Verificando login no Vercel..."
vercel whoami > /dev/null 2>&1

if [ $? -ne 0 ]; then
    echo "📝 Faça login no Vercel primeiro:"
    echo "1. Execute: vercel login"
    echo "2. Acesse o link que aparecer"
    echo "3. Faça login com sua conta"
    echo "4. Execute este script novamente"
    exit 1
fi

# Executa o deploy
echo "🌐 Fazendo deploy no Vercel..."
vercel --prod

echo "✅ Deploy concluído!"
echo "📋 Verifique o dashboard do Vercel para configurar as variáveis de ambiente"
echo "🔗 URL do deploy: verifique o output acima"