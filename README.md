# Desafio Técnico SENAI - Frontend

Frontend desenvolvido em React + TypeScript para gestão administrativa, autenticação, usuários, colaboradores e reembolsos.

## Tecnologias Utilizadas

- **React 18** - Biblioteca JavaScript para construção de interfaces
- **TypeScript** - Superset JavaScript com tipagem estática
- **Vite** - Build tool e dev server rápido
- **React Router** - Roteamento client-side
- **TanStack Query (React Query)** - Gerenciamento de estado do servidor e cache
- **Axios** - Cliente HTTP para requisições à API
- **Tailwind CSS** - Framework CSS utilitário

## Estrutura do Projeto

```
DesafioTecnicoSenai.Web/
├── src/
│   ├── components/      # Componentes reutilizáveis
│   │   ├── DataTable.tsx
│   │   ├── Layout.tsx
│   │   ├── Modal.tsx
│   │   └── ProtectedRoute.tsx
│   ├── config/          # Configurações
│   │   └── api.ts       # Configuração do Axios
│   ├── pages/           # Páginas da aplicação
│   │   ├── Login.tsx
│   │   ├── Dashboard.tsx
│   │   ├── Colaboradores.tsx
│   │   ├── Reembolsos.tsx
│   │   ├── Usuarios.tsx
│   │   ├── Cargos.tsx
│   │   ├── Funcoes.tsx
│   │   └── TipoDespesas.tsx
│   ├── services/        # Serviços de API
│   │   ├── authService.ts
│   │   ├── crudService.ts
│   │   ├── colaboradorService.ts
│   │   ├── reembolsoService.ts
│   │   ├── usuarioService.ts
│   │   ├── cargoService.ts
│   │   ├── funcaoService.ts
│   │   └── tipoDespesaService.ts
│   ├── types/           # Tipos TypeScript
│   │   └── index.ts
│   ├── App.tsx          # Componente raiz
│   ├── main.tsx         # Entry point
│   └── index.css        # Estilos globais
├── .env                 # Variáveis de ambiente
└── package.json
```

## Pré-requisitos

- Node.js 18+ e npm
- API backend rodando (ver README da API)

## Instalação

1. Instale as dependências:

```bash
npm install
```

2. Configure as variáveis de ambiente:

Copie o arquivo `.env.example` para `.env` e ajuste a URL da API se necessário:

```bash
cp .env.example .env
```

Edite o arquivo `.env`:

```env
VITE_API_BASE_URL=https://localhost:7000
```

## Executando o Projeto

Para executar o projeto em modo de desenvolvimento:

```bash
npm run dev
```

O projeto estará disponível em `http://localhost:5173`

## Build para Produção

Para gerar o build de produção:

```bash
npm run build
```

Os arquivos serão gerados na pasta `dist/`.

Para visualizar o build de produção:

```bash
npm run preview
```

## Funcionalidades

### Autenticação

- Login com email e senha
- Gerenciamento de token JWT
- Proteção de rotas autenticadas
- Logout

### Módulos CRUD

O sistema possui CRUD completo para:

1. **Colaboradores** - Cadastro e gestão de colaboradores
2. **Reembolsos** - Solicitação e gestão de reembolsos
3. **Usuários** - Gestão de usuários do sistema
4. **Cargos** - Cadastro de cargos
5. **Funções** - Cadastro de funções
6. **Tipo de Despesas** - Cadastro de tipos de despesas

### Características

- Interface responsiva com Tailwind CSS
- Tabelas paginadas para listagem de dados
- Modais para criação/edição de registros
- Validação de formulários
- Feedback visual para ações do usuário
- Tratamento de erros de API
- Loading states durante requisições

## Integração com a API

O frontend está configurado para se comunicar com a API backend através do serviço Axios. As principais configurações:

- **Base URL**: Configurada via variável de ambiente `VITE_API_BASE_URL`
- **Autenticação**: Token JWT enviado automaticamente no header `Authorization`
- **Interceptors**: Configurados para adicionar token e tratar erros 401

## Desenvolvimento

### Adicionando uma nova página

1. Crie o componente da página em `src/pages/`
2. Adicione a rota em `src/App.tsx`
3. Adicione o item no menu em `src/components/Layout.tsx`

### Adicionando um novo serviço

1. Crie o serviço em `src/services/`
2. Use o `createCrudService` para criar serviços CRUD padrão
3. Importe e use o serviço nas páginas necessárias

## Observações

- Todas as validações e regras de negócio são feitas no backend
- O frontend é responsável apenas por apresentar dados e interagir com o usuário
- Não há conexões diretas com banco de dados no frontend