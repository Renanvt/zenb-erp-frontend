# Multi-stage build para otimização
FROM --platform=linux/arm64 node:20-alpine AS base

# Instalar pnpm
RUN npm install -g pnpm@8.15.0

# Definir diretório de trabalho
WORKDIR /app

# Copiar arquivos de configuração do workspace
COPY pnpm-workspace.yaml package.json ./
COPY packages/frontend/package.json ./packages/frontend/
COPY shared/package.json ./shared/ 2>/dev/null || true

# Instalar dependências
RUN pnpm install --frozen-lockfile

# Stage de desenvolvimento
FROM base AS development
COPY . .
EXPOSE 3000
CMD ["pnpm", "dev:frontend"]

# Stage de build
FROM base AS builder
COPY . .
RUN pnpm build:frontend

# Stage de produção
FROM --platform=linux/arm64 nginx:alpine AS production

# Copiar arquivos buildados
COPY --from=builder /app/packages/frontend/dist /usr/share/nginx/html

# Configuração do Nginx para SPA
COPY packages/frontend/nginx.conf /etc/nginx/conf.d/default.conf

# Expor porta
EXPOSE 80

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost/ || exit 1

CMD ["nginx", "-g", "daemon off;"]