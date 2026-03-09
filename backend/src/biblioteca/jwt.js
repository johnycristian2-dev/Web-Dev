// Biblioteca para assinar e validar JSON Web Tokens.
const jwt = require('jsonwebtoken')

// Gera token de autenticação a partir dos dados essenciais do usuário.
function signToken(user) {
  // Chave secreta vinda do .env (com fallback para ambiente local).
  const secret = process.env.JWT_SECRET || 'dev-secret-change-me'

  // Assina payload com identificação mínima e prazo de expiração.
  return jwt.sign(
    {
      // sub = subject (identificador principal do usuário no token).
      sub: String(user.id),
      nickname: user.nickname,
      role: user.role,
    },
    secret,
    // Token válido por 7 dias.
    { expiresIn: '7d' },
  )
}

// Exporta utilitário para uso nos controllers de autenticação.
module.exports = {
  signToken,
}
