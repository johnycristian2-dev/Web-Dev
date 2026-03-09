// Router isolado para endpoints de autenticação.
const { Router } = require('express')
// Controllers responsáveis por cadastro e login.
const { register, login } = require('../controladores/autenticacao.controlador')

// Instância de roteador do módulo autenticação.
const autenticacaoRotas = Router()

// Cria novo usuário e já devolve token.
autenticacaoRotas.post('/register', register)
// Autentica usuário existente e devolve token.
autenticacaoRotas.post('/login', login)

// Exporta rotas para montagem no app principal.
module.exports = autenticacaoRotas
