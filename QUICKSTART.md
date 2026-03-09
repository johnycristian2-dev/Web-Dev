# 🚀 Guia Rápido - Iniciar Frontend

## 0. Subir tudo com um comando (recomendado)

No diretório raiz do projeto:

```bash
npm install
npm run dev:all
```

Isso sobe **backend** e **frontend-nuxt** juntos, evitando erro de `Failed to fetch` quando uma das partes não está ativa.

## 1. Certifique-se que o backend está rodando

Abra um terminal e rode:

```bash
cd backend
npm run dev
```

O backend deve estar em http://localhost:3333

## 2. (Opcional) Adicione produtos de exemplo

Se o banco estiver vazio, rode o seed:

```bash
cd backend
npm run seed
```

Ou adicione produtos pela interface Admin após fazer login.

## 3. Inicie o servidor frontend

Abra **outro terminal** e rode:

```bash
cd frontend
npm run dev
```

**Ou use qualquer servidor HTTP:**

```bash
# Python 3
python -m http.server 8080

# Node.js http-server
npx http-server -p 8080 -c-1

# PHP
php -S localhost:8080
```

## 4. Acesse o frontend

Abra seu navegador em: **http://localhost:8080**

## 5. Teste a aplicação

### Cadastro

1. Clique em "Cadastro"
2. Crie um usuário (pode deixar email em branco para cadastro anônimo)
3. Faça login

### Produtos

- Veja os produtos disponíveis
- Adicione itens ao carrinho

### Carrinho

- Veja itens adicionados
- Altere quantidades
- Remova itens
- Finalize o pedido

### Checkout

- Preencha o endereço de entrega
- Confirme o pedido

### Chat

- Envie mensagens
- Veja mensagens de outros usuários
- Atualização automática a cada 3s

### Admin

- Adicione novos produtos com imagem
- Preencha nome, descrição, preço
- Faça upload de uma imagem

## Troubleshooting

### Erro de CORS

- Certifique-se que o backend tem `cors()` habilitado (já configurado)

### Produtos não aparecem

- Execute o seed: `npm run seed` no backend
- Ou adicione produtos via Admin

### Imagens não carregam

- Verifique se a pasta `backend/uploads` existe
- Produtos do seed usam placeholders (adicione produtos reais via Admin)

### Token inválido

- Faça logout e login novamente
- Limpe o localStorage do navegador (F12 → Application → Local Storage)

## Stack Tecnológica

- **Frontend**: HTML5, CSS3, JavaScript (ES6 Modules)
- **Backend**: Node.js, Express, Prisma
- **Banco**: PostgreSQL
- **Auth**: JWT
- **File Upload**: Multer

## Endpoints Testados

✅ POST /auth/register
✅ POST /auth/login  
✅ GET /products
✅ POST /products (com imagem)
✅ GET /cart
✅ POST /cart/items
✅ PATCH /cart/items/:id
✅ DELETE /cart/items/:id
✅ POST /checkout/finalize
✅ GET /chat/messages
✅ POST /chat/messages

---

Desenvolvido para testar a API JohnyPI 🎯
