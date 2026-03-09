// Biblioteca para validação do token JWT.
const jwt = require('jsonwebtoken')

// Middleware que protege rotas exigindo Authorization: Bearer <token>.
function authMiddleware(req, res, next) {
  // Lê header de autenticação enviado pelo cliente.
  const authHeader = req.headers.authorization
  if (!authHeader) {
    return res.status(401).json({ error: 'Token não informado' })
  }

  // Separa tipo e token.
  const [type, token] = authHeader.split(' ')
  if (type !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Formato de token inválido' })
  }

  try {
    // Usa a mesma chave usada na assinatura do token.
    const secret = process.env.JWT_SECRET || 'dev-secret-change-me'
    // Verifica assinatura e validade do token.
    const payload = jwt.verify(token, secret)

    // Anexa dados essenciais do usuário na requisição.
    req.user = {
      id: Number(payload.sub),
      nickname: payload.nickname,
      role: payload.role,
    }

    // Continua para o próximo middleware/controller.
    return next()
  } catch {
    // Token inválido, expirado ou malformado.
    return res.status(401).json({ error: 'Token inválido ou expirado' })
  }
}

// Exporta middleware para rotas protegidas.
module.exports = authMiddleware
