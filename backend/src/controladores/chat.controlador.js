// Validação dos payloads e query params do chat.
const { z } = require('zod')
// Cliente Prisma para leitura/escrita de mensagens.
const prisma = require('../biblioteca/prisma')

const sendMessageSchema = z.object({
  text: z.string().trim().min(1).max(500),
})

const listMessagesQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50),
})

// Envia uma nova mensagem no chat da comunidade.
async function sendMessage(req, res) {
  try {
    const { text } = sendMessageSchema.parse(req.body)

    const message = await prisma.chatMessage.create({
      data: {
        user: {
          connect: { id: req.user.id },
        },
        text,
      },
      include: {
        user: {
          select: {
            id: true,
            nickname: true,
            avatarPath: true,
          },
        },
      },
    })

    return res.status(201).json(message)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res
        .status(400)
        .json({ error: 'Dados inválidos', details: error.issues })
    }

    return res.status(500).json({ error: 'Erro interno ao enviar mensagem' })
  }
}

// Lista mensagens recentes da comunidade.
async function listMessages(req, res) {
  try {
    const { limit } = listMessagesQuerySchema.parse(req.query)

    const messagesDesc = await prisma.chatMessage.findMany({
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: {
        user: {
          select: {
            id: true,
            nickname: true,
            avatarPath: true,
          },
        },
      },
    })

    // Retorna em ordem cronológica crescente para facilitar renderização no front.
    const messages = messagesDesc.reverse()

    return res.json(messages)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res
        .status(400)
        .json({ error: 'Parâmetros inválidos', details: error.issues })
    }

    return res.status(500).json({ error: 'Erro interno ao listar mensagens' })
  }
}

module.exports = {
  sendMessage,
  listMessages,
}
