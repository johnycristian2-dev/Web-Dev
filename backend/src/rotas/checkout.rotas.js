// Router de finalização de compra.
const { Router } = require('express')
// Middleware para garantir usuário autenticado.
const intermediarioAutenticacao = require('../intermediarios/autenticacao')
const {
  finalizeCheckout,
  listOrders,
} = require('../controladores/checkout.controlador')

const checkoutRotas = Router()

// Todas as rotas de checkout exigem autentica\u00e7\u00e3o.
checkoutRotas.use(intermediarioAutenticacao)

// Finaliza carrinho em pedido criado.
checkoutRotas.post('/finalize', finalizeCheckout)
// Lista pedidos já finalizados do usuário.
checkoutRotas.get('/orders', listOrders)

module.exports = checkoutRotas
