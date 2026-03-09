function adminMiddleware(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Usuário não autenticado' })
  }

  if (String(req.user.role || '').toUpperCase() !== 'ADMIN') {
    return res
      .status(403)
      .json({ error: 'Acesso restrito para administradores' })
  }

  return next()
}

module.exports = adminMiddleware
