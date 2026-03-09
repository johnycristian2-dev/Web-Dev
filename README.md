# 🛒 JohnyPI - E-commerce API + Frontend

Sistema completo de e-commerce com API REST e frontend MVP.

## 📋 Funcionalidades

### Backend (API REST)

- ✅ Autenticação com JWT (registro e login)
- ✅ Gerenciamento de produtos (CRUD com upload de imagem)
- ✅ Carrinho de compras
- ✅ Checkout com endereço de entrega
- ✅ Chat da comunidade em tempo real
- ✅ Validação de dados com Zod
- ✅ Banco de dados PostgreSQL com Prisma ORM

### Frontend (HTML/CSS/JS)

- ✅ Interface responsiva e moderna
- ✅ Login e cadastro de usuários
- ✅ Listagem de produtos
- ✅ Carrinho interativo
- ✅ Finalização de pedido com formulário de endereço
- ✅ Chat com atualização automática
- ✅ Painel admin para adicionar produtos

## 🚀 Quick Start

### 1. Backend

```bash
cd backend

# Instalar dependências
npm install

# Configurar banco de dados (.env)
DATABASE_URL="postgresql://usuario:senha@localhost:5432/johnypi"
JWT_SECRET="seu-secret-aqui"

# Rodar migrações
npm run prisma:migrate

# Gerar Prisma Client
npm run prisma:generate

# Adicionar produtos de exemplo (opcional)
npm run seed

# Iniciar servidor (porta 3333)
npm run dev
```

### 2. Frontend

```bash
cd frontend

# Iniciar servidor (porta 8081)
npm run dev

# Ou use outro servidor HTTP:
# python -m http.server 8081
# npx http-server -p 8081 -c-1
```

### 3. Acessar

- **Frontend**: http://localhost:8081
- **Backend API**: http://localhost:3333
- **Prisma Studio**: `npm run prisma:studio` (no backend)

## 📁 Estrutura do Projeto

```
JohnyPI/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma          # Schema do banco
│   │   └── migrations/            # Histórico de migrações
│   ├── src/
│   │   ├── controllers/           # Lógica de negócio
│   │   ├── routes/                # Definição de rotas
│   │   ├── middleware/            # Auth, validações
│   │   ├── lib/                   # Prisma, JWT
│   │   ├── app.js                 # Configuração Express
│   │   └── server.js              # Inicialização
│   ├── uploads/                   # Imagens de produtos
│   ├── seed.js                    # Script de seed
│   └── package.json
│
├── frontend/
│   ├── index.html                 # SPA principal
│   ├── styles.css                 # Estilos globais
│   ├── api.js                     # Cliente da API
│   ├── app.js                     # Lógica da aplicação
│   ├── package.json
│   └── README.md
│
├── QUICKSTART.md                  # Guia rápido
└── README.md                      # Este arquivo
```

## 🔌 Endpoints da API

### Auth

- `POST /auth/register` - Cadastro de usuário
- `POST /auth/login` - Login

### Products

- `GET /products` - Listar produtos ativos
- `POST /products` - Criar produto (requer imagem)

### Cart

- `GET /cart` - Obter carrinho atual
- `POST /cart/items` - Adicionar item
- `PATCH /cart/items/:id` - Atualizar quantidade
- `DELETE /cart/items/:id` - Remover item

### Checkout

- `POST /checkout/finalize` - Finalizar pedido

### Chat

- `GET /chat/messages?limit=50` - Listar mensagens
- `POST /chat/messages` - Enviar mensagem

## 🎯 Fluxo de Uso

1. **Cadastro/Login** → Crie uma conta ou faça login
2. **Produtos** → Navegue pelos produtos e adicione ao carrinho
3. **Carrinho** → Ajuste quantidades e revise itens
4. **Checkout** → Preencha endereço e finalize o pedido
5. **Chat** → Interaja com a comunidade
6. **Admin** → Adicione novos produtos (qualquer usuário autenticado)

## 🛠️ Tecnologias Utilizadas

### Backend

- Node.js + Express
- Prisma ORM
- PostgreSQL
- JWT (autenticação)
- Bcrypt (hash de senhas)
- Multer (upload de arquivos)
- Zod (validação)

### Frontend

- HTML5
- CSS3 (Flexbox, Grid)
- JavaScript ES6+ (Modules)
- Fetch API
- LocalStorage

## 📝 Scripts Disponíveis

### Backend

```bash
npm run dev              # Desenvolvimento com nodemon
npm run start            # Produção
npm run prisma:migrate   # Criar/aplicar migrações
npm run prisma:generate  # Gerar Prisma Client
npm run prisma:studio    # Interface visual do DB
npm run seed             # Adicionar produtos de exemplo
```

### Frontend

```bash
npm run dev              # Servidor HTTP na porta 8080
```

## 🧪 Testando a API

Os testes já foram executados com sucesso:

✅ Registro e login de usuários  
✅ Adição de itens ao carrinho  
✅ Atualização e remoção de itens  
✅ Finalização de pedido com endereço  
✅ Envio e listagem de mensagens no chat

## 📦 Dependências Principais

### Backend

- express: Framework web
- @prisma/client: ORM
- jsonwebtoken: Auth JWT
- bcrypt: Hash de senhas
- multer: Upload de arquivos
- zod: Validação de dados
- cors: CORS habilitado

### Frontend

- Sem dependências (HTML/CSS/JS puro)
- http-server: Servidor de desenvolvimento

## 🔒 Segurança

- Senhas hasheadas com bcrypt
- Autenticação via JWT
- Validação de entrada com Zod
- CORS configurado
- Proteção de rotas com middleware

## 🎨 Features do Frontend

- Design responsivo
- SPA (Single Page Application)
- Navegação por tabs
- Atualização automática do chat (3s)
- Preview de imagens
- Validação de formulários
- Mensagens de erro/sucesso
- Upload de imagens com preview

## 📸 Screenshots

O frontend inclui:

- Página de login/cadastro com tabs
- Grid de produtos com imagens
- Carrinho interativo
- Formulário de checkout completo
- Chat em tempo real
- Painel admin para adicionar produtos

## 🐛 Troubleshooting

### Erro de conexão com banco

```bash
# Verifique se o PostgreSQL está rodando
# Confirme as credenciais no .env
# Rode as migrações: npm run prisma:migrate
```

### CORS Error

```bash
# O backend já tem CORS habilitado
# Certifique-se que está rodando na porta 3333
```

### Produtos não aparecem

```bash
# Execute o seed: npm run seed
# Ou adicione produtos via interface Admin
```

## 📄 Licença

ISC

## 👤 Autor

Johny

---

**Status**: ✅ Projeto completo e funcional  
**Última atualização**: 04/03/2026
