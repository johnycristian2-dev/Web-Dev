// Validação de payload dos endpoints de carrinho.
const { z } = require('zod')
// Cliente Prisma para acesso ao banco de dados.
const prisma = require('../biblioteca/prisma')

const addItemSchema = z.object({
  productId: z.coerce.number().int().positive(),
  qty: z.coerce.number().int().positive().default(1),
})

const updateItemSchema = z.object({
  qty: z.coerce.number().int().min(0),
})

async function recalcCartTotal(orderId) {
  const items = await prisma.orderItem.findMany({
    where: { orderId },
    select: { qty: true, unitPrice: true },
  })

  const total = items.reduce((acc, item) => acc + item.qty * item.unitPrice, 0)

  await prisma.order.update({
    where: { id: orderId },
    data: { total },
  })

  return total
}

async function getOrCreateCart(userId) {
  const existing = await prisma.order.findFirst({
    where: { userId, status: 'CARRINHO' },
  })

  if (existing) {
    return existing
  }

  return prisma.order.create({
    data: {
      user: {
        connect: { id: userId },
      },
      status: 'CARRINHO',
      total: 0,
    },
  })
}

async function getCart(req, res) {
  try {
    const cart = await prisma.order.findFirst({
      where: {
        userId: req.user.id,
        status: 'CARRINHO',
      },
      include: {
        items: {
          include: {
            product: true,
          },
          orderBy: { id: 'asc' },
        },
      },
    })

    if (!cart) {
      return res.json({
        id: null,
        status: 'CARRINHO',
        total: 0,
        items: [],
      })
    }

    return res.json(cart)
  } catch {
    return res.status(500).json({ error: 'Erro interno ao obter carrinho' })
  }
}

async function addItem(req, res) {
  try {
    const { productId, qty } = addItemSchema.parse(req.body)

    const product = await prisma.product.findFirst({
      where: { id: productId, active: true },
    })

    if (!product) {
      return res.status(404).json({ error: 'Produto não encontrado' })
    }

    const cart = await getOrCreateCart(req.user.id)

    const existingItem = await prisma.orderItem.findFirst({
      where: {
        orderId: cart.id,
        productId,
      },
    })

    if (existingItem) {
      await prisma.orderItem.update({
        where: { id: existingItem.id },
        data: {
          qty: existingItem.qty + qty,
          unitPrice: product.price,
        },
      })
    } else {
      await prisma.orderItem.create({
        data: {
          order: {
            connect: { id: cart.id },
          },
          product: {
            connect: { id: productId },
          },
          qty,
          unitPrice: product.price,
        },
      })
    }

    await recalcCartTotal(cart.id)

    const updatedCart = await prisma.order.findUnique({
      where: { id: cart.id },
      include: {
        items: {
          include: {
            product: true,
          },
          orderBy: { id: 'asc' },
        },
      },
    })

    return res.status(201).json(updatedCart)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res
        .status(400)
        .json({ error: 'Dados inválidos', details: error.issues })
    }

    return res.status(500).json({ error: 'Erro interno ao adicionar item' })
  }
}

async function updateItemQty(req, res) {
  try {
    const itemId = Number(req.params.itemId)
    if (!Number.isInteger(itemId) || itemId <= 0) {
      return res.status(400).json({ error: 'ID do item inválido' })
    }

    const { qty } = updateItemSchema.parse(req.body)

    const item = await prisma.orderItem.findUnique({
      where: { id: itemId },
      include: {
        order: true,
      },
    })

    if (
      !item ||
      item.order.userId !== req.user.id ||
      item.order.status !== 'CARRINHO'
    ) {
      return res.status(404).json({ error: 'Item do carrinho não encontrado' })
    }

    if (qty === 0) {
      await prisma.orderItem.delete({
        where: { id: itemId },
      })
    } else {
      await prisma.orderItem.update({
        where: { id: itemId },
        data: { qty },
      })
    }

    await recalcCartTotal(item.orderId)

    const updatedCart = await prisma.order.findUnique({
      where: { id: item.orderId },
      include: {
        items: {
          include: {
            product: true,
          },
          orderBy: { id: 'asc' },
        },
      },
    })

    return res.json(updatedCart)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res
        .status(400)
        .json({ error: 'Dados inválidos', details: error.issues })
    }

    return res.status(500).json({ error: 'Erro interno ao atualizar item' })
  }
}

async function removeItem(req, res) {
  try {
    const itemId = Number(req.params.itemId)
    if (!Number.isInteger(itemId) || itemId <= 0) {
      return res.status(400).json({ error: 'ID do item inválido' })
    }

    const item = await prisma.orderItem.findUnique({
      where: { id: itemId },
      include: {
        order: true,
      },
    })

    if (
      !item ||
      item.order.userId !== req.user.id ||
      item.order.status !== 'CARRINHO'
    ) {
      return res.status(404).json({ error: 'Item do carrinho não encontrado' })
    }

    await prisma.orderItem.delete({ where: { id: itemId } })
    await recalcCartTotal(item.orderId)

    const updatedCart = await prisma.order.findUnique({
      where: { id: item.orderId },
      include: {
        items: {
          include: {
            product: true,
          },
          orderBy: { id: 'asc' },
        },
      },
    })

    return res.json(updatedCart)
  } catch {
    return res.status(500).json({ error: 'Erro interno ao remover item' })
  }
}

module.exports = {
  getCart,
  addItem,
  updateItemQty,
  removeItem,
}
