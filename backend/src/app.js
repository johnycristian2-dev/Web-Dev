// Framework HTTP principal da API.
const express = require('express')
// Habilita requisições de outros domínios (frontend local, por exemplo).
const cors = require('cors')
// Rotas de autenticação (cadastro/login).
const autenticacaoRotas = require('./rotas/autenticacao.rotas')
// Rotas de produtos (criação, listagem e detalhe).
const produtoRotas = require('./rotas/produto.rotas')
// Rotas de carrinho de compras.
const carrinhoRotas = require('./rotas/carrinho.rotas')
// Rotas de checkout/finalização de compra.
const checkoutRotas = require('./rotas/checkout.rotas')
// Rotas do chat da comunidade.
const chatRotas = require('./rotas/chat.rotas')
// Rotas de perfil do usuário.
const perfilRotas = require('./rotas/perfil.rotas')

// Cria a aplicação Express.
const app = express()

// Permite CORS para consumo da API.
app.use(cors())
// Faz parse automático de JSON no body das requisições.
app.use(express.json())
// Expõe arquivos da pasta uploads para acesso público via /uploads.
app.use('/uploads', express.static('uploads'))

// Endpoint simples para verificar se a API está online.
app.get('/health', (req, res) => {
  res.json({ status: 'ok' })
})

// Monta rotas de autenticação em /auth.
app.use('/auth', autenticacaoRotas)
// Monta rotas de produtos em /products.
app.use('/products', produtoRotas)
// Monta rotas de carrinho em /cart.
app.use('/cart', carrinhoRotas)
// Monta rotas de checkout em /checkout.
app.use('/checkout', checkoutRotas)
// Monta rotas de chat em /chat.
app.use('/chat', chatRotas)
// Monta rotas de perfil em /profile.
app.use('/profile', perfilRotas)

// Tratamento global de erros lançados por middlewares/rotas (ex.: multer).
app.use((error, req, res, next) => {
  if (error) {
    return res
      .status(400)
      .json({ error: error.message || 'Requisição inválida' })
  }

  // Se não houver erro, segue o fluxo normal.
  return next()
})

// Exporta o app para ser iniciado em src/server.js.
module.exports = app
