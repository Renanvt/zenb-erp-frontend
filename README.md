# Zenb ERP - Sistema de Gestão Empresarial

Sistema ERP moderno desenvolvido para pequenas e médias empresas brasileiras, com foco em simplicidade, performance e escalabilidade.

## 🚀 Tecnologias

### Frontend
- **React 18.3.1** - Interface de usuário moderna
- **TypeScript 5.3.3** - Tipagem estática
- **Vite 5.0.0** - Build tool rápido
- **Tailwind CSS** - Framework CSS utilitário
- **React Query** - Gerenciamento de estado servidor
- **React Router** - Roteamento SPA

### Backend
- **Node.js 20.11.0 LTS** - Runtime JavaScript
- **Express.js 4.18.2** - Framework web
- **TypeScript 5.3.3** - Tipagem estática
- **PostgreSQL 15** - Banco de dados principal
- **Redis 7** - Cache e sessões
- **Winston** - Sistema de logs

### Infraestrutura
- **Docker & Docker Compose** - Containerização
- **PNPM 8.15.0** - Gerenciador de pacotes
- **Oracle Cloud ARM** - Hospedagem (A1.flex instances)

## 📋 Pré-requisitos

- **Node.js** >= 20.11.0
- **PNPM** >= 8.15.0
- **Docker** >= 24.0.0
- **Docker Compose** >= 2.0.0

### Instalação dos Pré-requisitos

```bash
# Instalar Node.js 20.11.0 LTS
# Baixe de: https://nodejs.org/

# Instalar PNPM globalmente
npm install -g pnpm@8.15.0

# Verificar versões
node --version  # v20.11.0+
pnpm --version  # 8.15.0+
docker --version  # 24.0.0+
docker-compose --version  # 2.0.0+
```

## 🛠️ Setup de Desenvolvimento Local

### 1. Clone e Configuração Inicial

```bash
# Clonar repositório
git clone <repository-url>
cd zenb-erp

# Instalar dependências
pnpm install

# Configurar variáveis de ambiente
cp packages/backend/.env.example packages/backend/.env.local
```

### 2. Configurar Banco de Dados Local

```bash
# Iniciar PostgreSQL e Redis via Docker
pnpm docker:dev

# Verificar se os serviços estão rodando
docker-compose ps

# Logs dos serviços (opcional)
pnpm docker:logs
```

### 3. Iniciar Aplicação

```bash
# Opção 1: Iniciar tudo (frontend + backend)
pnpm dev

# Opção 2: Iniciar serviços separadamente
pnpm dev:frontend  # http://localhost:3000
pnpm dev:backend   # http://localhost:3001

# Opção 3: Usar Docker para desenvolvimento
docker-compose up frontend backend
```

### 4. Verificar Funcionamento

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Health Check**: http://localhost:3001/health
- **Adminer (DB)**: http://localhost:8080 (opcional)

## 📁 Estrutura do Projeto

```
zenb-erp/
├── packages/
│   ├── frontend/                    # React application
│   │   ├── src/
│   │   │   ├── components/          # Componentes reutilizáveis
│   │   │   ├── pages/               # Páginas da aplicação
│   │   │   ├── hooks/               # Custom React hooks
│   │   │   ├── services/            # Serviços de API
│   │   │   └── utils/               # Utilitários
│   │   ├── Dockerfile               # Container frontend
│   │   └── package.json
│   └── backend/                     # Node.js API
│       ├── src/
│       │   ├── controllers/         # Controladores de rota
│       │   ├── middleware/          # Middleware Express
│       │   ├── routes/              # Definições de rotas
│       │   ├── services/            # Lógica de negócio
│       │   └── utils/               # Utilitários
│       ├── Dockerfile               # Container backend
│       └── package.json
├── shared/                          # Código compartilhado
├── infrastructure/                  # Infrastructure as Code
├── docs/                           # Documentação
├── docker-compose.yml              # Orquestração local
├── pnpm-workspace.yaml            # Configuração workspace
└── package.json                    # Configuração raiz
```

## 🔧 Scripts Disponíveis

### Scripts Principais
```bash
pnpm dev                # Iniciar frontend + backend
pnpm build              # Build completo (shared + backend + frontend)
pnpm test               # Executar todos os testes
pnpm lint               # Linting em todos os packages
pnpm clean              # Limpar node_modules e builds
```

### Scripts por Package
```bash
# Frontend
pnpm dev:frontend       # Servidor de desenvolvimento
pnpm build:frontend     # Build para produção
pnpm test:frontend      # Testes do frontend

# Backend
pnpm dev:backend        # Servidor de desenvolvimento
pnpm build:backend      # Build para produção
pnpm test:backend       # Testes do backend
```

### Scripts Docker
```bash
pnpm docker:dev         # Iniciar PostgreSQL + Redis
pnpm docker:down        # Parar todos os containers
pnpm docker:logs        # Ver logs dos containers
```

## 🧪 Testes

```bash
# Executar todos os testes
pnpm test

# Testes com watch mode
pnpm test:frontend --watch
pnpm test:backend --watch

# Testes com coverage
pnpm test --coverage
```

## 🐛 Troubleshooting

### Problemas Comuns

#### 1. Erro de porta em uso
```bash
# Verificar processos na porta 3000/3001
netstat -ano | findstr :3000
netstat -ano | findstr :3001

# Matar processo (Windows)
taskkill /PID <PID> /F

# Ou usar porta alternativa
pnpm dev:frontend --port 3002
```

#### 2. Erro de dependências
```bash
# Limpar cache e reinstalar
pnpm clean
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

#### 3. Erro de Docker
```bash
# Parar e remover containers
docker-compose down -v

# Rebuild containers
docker-compose build --no-cache

# Verificar logs
docker-compose logs postgres
docker-compose logs redis
```

#### 4. Erro de banco de dados
```bash
# Verificar se PostgreSQL está rodando
docker-compose ps postgres

# Conectar ao banco para debug
docker-compose exec postgres psql -U zenb_dev -d zenb_erp_dev

# Reset do banco (cuidado!)
docker-compose down -v
docker volume rm zenb-erp_postgres_data
pnpm docker:dev
```

### Logs e Debug

```bash
# Ver logs do backend
tail -f packages/backend/logs/combined.log

# Debug com mais detalhes
DEBUG=zenb:* pnpm dev:backend

# Logs do Docker
docker-compose logs -f backend
docker-compose logs -f frontend
```

## 🚀 Deploy para Produção

### Oracle Cloud A1.flex

```bash
# Build para produção
pnpm build

# Build containers para ARM64
docker buildx build --platform linux/arm64 -t zenb-frontend .
docker buildx build --platform linux/arm64 -t zenb-backend .

# Deploy (configurar CI/CD posteriormente)
# Documentação completa em docs/deployment/
```

## 📚 Documentação Adicional

- [Arquitetura do Sistema](docs/architecture/)
- [Guia de Contribuição](docs/contributing.md)
- [API Documentation](docs/api/)
- [Deploy Guide](docs/deployment/)

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para detalhes.

## 👥 Time

- **Desenvolvimento**: Zenb ERP Team
- **Arquitetura**: James (Dev Agent)

---

**Zenb ERP** - Simplificando a gestão empresarial brasileira 🇧🇷