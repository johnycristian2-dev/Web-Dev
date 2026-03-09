# Frontend MVP - JohnyPI

Frontend simples em HTML/CSS/JS puro para testar a API JohnyPI.

## Funcionalidades

- ✅ Autenticação (Login/Registro)
- ✅ Listagem de produtos
- ✅ Carrinho de compras
- ✅ Checkout com endereço
- ✅ Chat da comunidade

## Como usar

### 1. Certifique-se que o backend está rodando

```bash
cd ../backend
npm run dev
```

O backend deve estar rodando em http://localhost:3333

### 2. Inicie o servidor frontend

```bash
npm run dev
```

Ou use qualquer servidor HTTP simples:

```bash
# Com Python
python -m http.server 8080

# Com Node.js (http-server)
npx http-server -p 8080 -c-1

# Com PHP
php -S localhost:8080
```

### 3. Acesse no navegador

Abra http://localhost:8080

## Fluxo de teste

1. **Cadastro/Login**: Crie uma conta ou use uma existente
2. **Produtos**: Veja os produtos disponíveis e adicione ao carrinho
3. **Carrinho**: Gerencie quantidades e remova itens
4. **Checkout**: Preencha o endereço e finalize o pedido
5. **Chat**: Envie mensagens e veja mensagens de outros usuários (atualização automática a cada 3s)

## Estrutura

```
frontend/
├── index.html      # Página principal (SPA)
├── styles.css      # Estilos globais
├── api.js          # Módulo de comunicação com API
├── app.js          # Lógica principal da aplicação
├── package.json    # Configuração e scripts
└── README.md       # Este arquivo
```

## Tecnologias

- HTML5
- CSS3
- JavaScript (ES6 Modules)
- Fetch API
- LocalStorage para autenticação

## Endpoints da API utilizados

### Auth

- `POST /auth/register` - Cadastro
- `POST /auth/login` - Login

### Products

- `GET /products` - Listar produtos ativos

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

## Observações

- O frontend faz refresh automático do chat a cada 3 segundos quando a página está ativa
- O token JWT é armazenado no localStorage
- As imagens dos produtos são carregadas da pasta `/uploads` do backend
- Formulários têm validação básica no HTML5
