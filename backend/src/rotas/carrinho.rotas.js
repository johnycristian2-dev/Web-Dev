// Router de endpoints de carrinho.
const { Router } = require('express')
// Middleware de autenticação para vincular carrinho ao usuário logado.
const intermediarioAutenticacao = require('../intermediarios/autenticacao')
const {
  getCart,
  addItem,
  updateItemQty,
  removeItem,
} = require('../controladores/carrinho.controlador')

const carrinhoRotas = Router()

// Todas as rotas de carrinho exigem usuário autenticado.
carrinhoRotas.use(intermediarioAutenticacao)

// Retorna carrinho atual do usuário.
carrinhoRotas.get('/', getCart)
// Adiciona item ao carrinho.
carrinhoRotas.post('/items', addItem)
// Atualiza quantidade de item existente.
carrinhoRotas.patch('/items/:itemId', updateItemQty)
// Remove item do carrinho.
carrinhoRotas.delete('/items/:itemId', removeItem)

module.exports = carrinhoRotas
