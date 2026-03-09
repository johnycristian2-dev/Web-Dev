// Validação de dados do perfil
const { z } = require('zod')
// Cliente Prisma para acesso ao banco
const prisma = require('../biblioteca/prisma')
// Para hash de senha
const bcrypt = require('bcrypt')

// Schema de validação para atualização de perfil
const updateProfileSchema = z.object({
  nickname: z.string().trim().min(3).max(30).optional(),
  email: z.string().email().optional(),
  location: z.string().trim().max(120).optional(),
  about: z.string().trim().max(500).optional(),
})

// Schema de validação para mudança de senha
const changePasswordSchema = z.object({
  currentPassword: z.string().min(6),
  newPassword: z.string().min(6).max(100),
  confirmPassword: z.string().min(6).max(100),
})

// Obter perfil do usuário
async function getProfile(req, res) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        nickname: true,
        email: true,
        avatarPath: true,
        location: true,
        about: true,
        createdAt: true,
      },
    })

    if (!user) {
      return res.status(404).json({ error: 'Usuário não encontrado' })
    }

    return res.json(user)
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao obter perfil' })
  }
}

// Atualizar perfil do usuário
async function updateProfile(req, res) {
  try {
    const parsed = updateProfileSchema.parse(req.body)

    // Verifica se novo nickname com já existe
    if (parsed.nickname) {
      const existing = await prisma.user.findUnique({
        where: { nickname: parsed.nickname },
      })
      if (existing && existing.id !== req.user.id) {
        return res.status(409).json({ error: 'Nickname já está em uso' })
      }
    }

    // Verifica se novo email já existe
    if (parsed.email) {
      const existing = await prisma.user.findUnique({
        where: { email: parsed.email },
      })
      if (existing && existing.id !== req.user.id) {
        return res.status(409).json({ error: 'Email já está em uso' })
      }
    }

    const updateData = {}
    if (parsed.nickname) updateData.nickname = parsed.nickname
    if (parsed.email) updateData.email = parsed.email
    if (parsed.location !== undefined) updateData.location = parsed.location
    if (parsed.about !== undefined) updateData.about = parsed.about
    updateData.updatedAt = new Date()

    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: updateData,
      select: {
        id: true,
        nickname: true,
        email: true,
        avatarPath: true,
        location: true,
        about: true,
        createdAt: true,
      },
    })

    return res.json(updatedUser)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res
        .status(400)
        .json({ error: 'Dados inválidos', details: error.issues })
    }
    return res.status(500).json({ error: 'Erro ao atualizar perfil' })
  }
}

// Upload de avatar
async function uploadAvatar(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Imagem do avatar é obrigatória' })
    }

    const avatarPath = `/uploads/${req.file.filename}`

    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        avatarPath,
        updatedAt: new Date(),
      },
      select: {
        id: true,
        nickname: true,
        email: true,
        avatarPath: true,
        location: true,
        about: true,
        createdAt: true,
      },
    })

    return res.json(updatedUser)
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao fazer upload do avatar' })
  }
}

// Mudar senha
async function changePassword(req, res) {
  try {
    const parsed = changePasswordSchema.parse(req.body)

    if (parsed.newPassword !== parsed.confirmPassword) {
      return res.status(400).json({ error: 'Senhas não conferem' })
    }

    // Obter usuário com hash de senha
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { passwordHash: true },
    })

    // Verificar senha atual
    const passwordMatch = await bcrypt.compare(
      parsed.currentPassword,
      user.passwordHash,
    )

    if (!passwordMatch) {
      return res.status(401).json({ error: 'Senha atual incorreta' })
    }

    // Hash de nova senha
    const newPasswordHash = await bcrypt.hash(parsed.newPassword, 10)

    await prisma.user.update({
      where: { id: req.user.id },
      data: {
        passwordHash: newPasswordHash,
        updatedAt: new Date(),
      },
    })

    return res.json({ message: 'Senha alterada com sucesso' })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res
        .status(400)
        .json({ error: 'Dados inválidos', details: error.issues })
    }
    return res.status(500).json({ error: 'Erro ao alterar senha' })
  }
}

module.exports = {
  getProfile,
  updateProfile,
  uploadAvatar,
  changePassword,
}
