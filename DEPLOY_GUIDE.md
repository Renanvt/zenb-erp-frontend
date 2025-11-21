# Deploy Zenb ERP - Frontend

## Opção 1: Deploy via Vercel CLI (Recomendado)

1. **Faça login no Vercel:**
   ```bash
   vercel login
   ```
   - Acesse o link que aparecer no terminal
   - Faça login com sua conta do Vercel

2. **Execute o deploy:**
   ```bash
   cd packages/frontend
   vercel --prod
   ```

3. **Configure as variáveis de ambiente:**
   - VITE_API_URL: URL do seu backend
   - VITE_SUPABASE_URL: URL do seu projeto Supabase
   - VITE_SUPABASE_ANON_KEY: Chave anônima do Supabase

## Opção 2: Deploy via Dashboard Vercel

1. **Acesse:** https://vercel.com/dashboard
2. **Clique em "New Project"**
3. **Importe seu repositório GitHub/GitLab**
4. **Configure o projeto:**
   - Framework Preset: Vite
   - Root Directory: packages/frontend
   - Build Command: pnpm --filter frontend build
   - Install Command: pnpm install
   - Output Directory: dist

5. **Configure as variáveis de ambiente** (ver abaixo)

## Opção 3: Deploy Manual (Arquivos Estáticos)

1. **Faça o build local:**
   ```bash
   pnpm build:frontend
   ```

2. **Os arquivos estarão em:** `packages/frontend/dist/`

3. **Faça upload manual no Vercel ou outro host estático**

## Variáveis de Ambiente Necessárias

```bash
# Frontend
VITE_API_URL=https://seu-backend.com
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anon
VITE_APP_NAME=Zenb ERP
VITE_APP_VERSION=1.0.0
```

## Backend

O backend (Express + Supabase) deve permanecer em seu provedor atual:
- Configure CORS para aceitar o domínio do Vercel
- Configure SSL/TLS
- Configure as variáveis de ambiente do Supabase

## Verificação Pós-Deploy

1. **Teste o login:** Tente acessar a página de login
2. **Teste as APIs:** Verifique se o frontend consegue se comunicar com o backend
3. **Teste o Supabase:** Verifique as integrações com o banco de dados
4. **Teste as funcionalidades:** Produtos, empresas, usuários, etc.

## Testes Locais Antes do Deploy

1. **Instalar dependências**
   
   ```bash
   pnpm install
   ```

2. **Subir ambiente de desenvolvimento (frontend + backend)**
   
   ```bash
   pnpm dev
   # Frontend: http://localhost:5173
   # Backend Health: http://localhost:3001/health
   ```

3. **Verificar saúde do backend**
   
   ```bash
   curl http://localhost:3001/health
   ```

   - Esperado: `status: healthy`, `database: ok`, latências baixas.

4. **Testar conexão com Supabase (Service Role no backend)**
   
   - Garanta que o backend tenha `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` em `packages/backend/.env.local` (ou `.env.supabase`).
   - Com o servidor rodando, use endpoints que acessam banco (ex.: `/api/users`, `/api/companies`) ou o health para validar `database: ok`.

5. **Verificar chamadas do frontend para o backend**
   
   - Em dev, o Vite proxy redireciona `/api` para `http://localhost:3001`.
   - Navegue e execute ações que fazem requisições (login, listar produtos) e observe o console de rede.

## Configuração de `packages/frontend/vercel.json`

- **Objetivo**: garantir SPA fallback e headers de segurança em produção.

```json
{
  "version": 2,
  "builds": [{ "src": "package.json", "use": "@vercel/static-build", "config": { "distDir": "dist" } }],
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }],
  "headers": [{
    "source": "/(.*)",
    "headers": [
      { "key": "Strict-Transport-Security", "value": "max-age=31536000; includeSubDomains; preload" },
      { "key": "X-Frame-Options", "value": "DENY" },
      { "key": "X-Content-Type-Options", "value": "nosniff" },
      { "key": "Referrer-Policy", "value": "no-referrer" },
      { "key": "Permissions-Policy", "value": "camera=(), microphone=(), geolocation=()" },
      { "key": "Content-Security-Policy", "value": "default-src 'self'; connect-src 'self' https: wss: https://*.supabase.co wss://*.supabase.co; img-src 'self' data: https:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'; upgrade-insecure-requests" }
    ]
  }]
}
```

- Coloque este arquivo em `packages/frontend/`.
- Em Vercel, defina o projeto com Root Directory `packages/frontend`.

## Build em `packages/frontend/package.json`

- **Scripts necessários**:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  }
}
```

- **Configuração do projeto no Vercel**:
  - Framework Preset: Other (ou Vite)
  - Root Directory: `packages/frontend`
  - Install Command: `pnpm install`
  - Build Command: `pnpm build`
  - Output Directory: `dist`

## Variáveis de Ambiente (Vercel)

- Defina em Production (e Preview, se necessário):
  - `VITE_API_URL` → URL pública do backend
  - `VITE_SUPABASE_URL` → `https://<ref>.supabase.co`
  - `VITE_SUPABASE_ANON_KEY` → chave anônima do projeto

## Checklist Final

- [ ] Health `http://localhost:3001/health` retorna `healthy`
- [ ] Frontend abre em `http://localhost:5173` e consome `/api`
- [ ] Variáveis `VITE_*` configuradas no Vercel
- [ ] Backend aceita `FRONTEND_URL` do Vercel (CORS)

## Suporte

Se encontrar problemas:
1. Verifique os logs do Vercel
2. Verifique os logs do backend
3. Verifique as variáveis de ambiente
4. Teste localmente primeiro