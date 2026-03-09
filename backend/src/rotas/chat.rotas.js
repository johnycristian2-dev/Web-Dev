// Router do chat da comunidade.
const { Router } = require('express')
// Middleware para identificar usuário autenticado.
const intermediarioAutenticacao = require('../intermediarios/autenticacao')
const {
  sendMessage,
  listMessages,
} = require('../controladores/chat.controlador')

const chatRotas = Router()

// Todas as rotas do chat exigem autentica\u00e7\u00e3o.
chatRotas.use(intermediarioAutenticacao)

// Lista mensagens recentes.
chatRotas.get('/messages', listMessages)
// Envia nova mensagem.
chatRotas.post('/messages', sendMessage)

module.exports = chatRotas
