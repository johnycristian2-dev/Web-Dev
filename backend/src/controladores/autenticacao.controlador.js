// Hash de senha para armazenamento seguro.
const bcrypt = require('bcrypt')
// Validação de payload de entrada.
const { z } = require('zod')
// Cliente Prisma para acesso ao banco.
const prisma = require('../biblioteca/prisma')
// Função de emissão de token JWT.
const { signToken } = require('../biblioteca/jwt')

// Regras de validação para cadastro.
const registerSchema = z.object({
  nickname: z.string().trim().min(3).max(30),
  password: z.string().min(6).max(100),
  email: z.string().email().optional(),
})

// Regras de validação para login.
const loginSchema = z.object({
  nickname: z.string().trim().min(3).max(30),
  password: z.string().min(6).max(100),
})

// Gera email interno quando usuário escolhe cadastro anônimo.
function buildAnonymousEmail(nickname) {
  const normalized = nickname.toLowerCase().replace(/[^a-z0-9]/g, '')
  return `${normalized || 'user'}.${Date.now()}@anon.local`
}

// Cadastro de novo usuário (anônimo ou com email explícito).
async function register(req, res) {
  try {
    // Valida e normaliza dados de entrada.
    const { nickname, password, email } = registerSchema.parse(req.body)

    // Evita duplicidade de nickname.
    const existingByNickname = await prisma.user.findUnique({
      where: { nickname },
      select: { id: true },
    })

    if (existingByNickname) {
      return res.status(409).json({ error: 'Nickname já está em uso' })
    }

    // Se email não vier, cria um email técnico interno para manter unicidade.
    const finalEmail = email || buildAnonymousEmail(nickname)

    // Evita duplicidade de email.
    const existingByEmail = await prisma.user.findUnique({
      where: { email: finalEmail },
      select: { id: true },
    })

    if (existingByEmail) {
      return res.status(409).json({ error: 'Email já está em uso' })
    }

    // Gera hash da senha para não salvar senha em texto puro.
    const passwordHash = await bcrypt.hash(password, 10)

    // Cria usuário no banco e retorna apenas campos seguros.
    const user = await prisma.user.create({
      data: {
        nickname,
        email: finalEmail,
        passwordHash,
      },
      select: {
        id: true,
        nickname: true,
        email: true,
        role: true,
        createdAt: true,
      },
    })

    // Emite token para sessão autenticada imediata após cadastro.
    const token = signToken(user)

    return res.status(201).json({ user, token })
  } catch (error) {
    // Erro de validação de entrada.
    if (error instanceof z.ZodError) {
      return res
        .status(400)
        .json({ error: 'Dados inválidos', details: error.issues })
    }

    // Erro inesperado de servidor.
    return res.status(500).json({ error: 'Erro interno no cadastro' })
  }
}

// Login por nickname + senha.
async function login(req, res) {
  try {
    // Valida payload de login.
    const { nickname, password } = loginSchema.parse(req.body)

    // Busca usuário pelo nickname único.
    const user = await prisma.user.findUnique({
      where: { nickname },
    })

    if (!user) {
      return res.status(401).json({ error: 'Credenciais inválidas' })
    }

    // Compara senha recebida com hash armazenado.
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash)

    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Credenciais inválidas' })
    }

    // Emite token para autenticar próximas requisições.
    const token = signToken(user)

    // Retorna dados públicos do usuário + token.
    return res.json({
      user: {
        id: user.id,
        nickname: user.nickname,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
      token,
    })
  } catch (error) {
    // Erro de validação de entrada.
    if (error instanceof z.ZodError) {
      return res
        .status(400)
        .json({ error: 'Dados inválidos', details: error.issues })
    }

    // Erro inesperado de servidor.
    return res.status(500).json({ error: 'Erro interno no login' })
  }
}

// Exporta handlers para uso nas rotas.
module.exports = {
  register,
  login,
}
