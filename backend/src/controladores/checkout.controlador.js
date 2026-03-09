// Validação de payload para finalização de compra.
const { z } = require('zod')
// Cliente Prisma para transações com pedido/endereço.
const prisma = require('../biblioteca/prisma')

const addressSchema = z.object({
  fullName: z.string().trim().min(3).max(120),
  phone: z.string().trim().min(8).max(30),
  street: z.string().trim().min(2).max(120),
  number: z.string().trim().min(1).max(20),
  district: z.string().trim().min(2).max(120),
  city: z.string().trim().min(2).max(120),
  state: z.string().trim().min(2).max(2),
  zip: z.string().trim().min(5).max(20),
  complement: z.string().trim().max(120).optional(),
})

const finalizeCheckoutSchema = z
  .object({
    addressId: z.coerce.number().int().positive().optional(),
    address: addressSchema.optional(),
  })
  .refine((data) => data.addressId || data.address, {
    message: 'Informe addressId ou dados de address para finalizar a compra',
    path: ['addressId'],
  })

function calculateOrderTotal(items) {
  return items.reduce((acc, item) => acc + item.qty * item.unitPrice, 0)
}

// Finaliza o carrinho atual do usuário em um pedido CRIADO.
async function finalizeCheckout(req, res) {
  try {
    const parsed = finalizeCheckoutSchema.parse(req.body)

    const cart = await prisma.order.findFirst({
      where: {
        userId: req.user.id,
        status: 'CARRINHO',
      },
      include: {
        items: true,
      },
    })

    if (!cart) {
      return res
        .status(400)
        .json({ error: 'Nenhum carrinho ativo para finalizar' })
    }

    if (!cart.items.length) {
      return res
        .status(400)
        .json({ error: 'Carrinho vazio não pode ser finalizado' })
    }

    let finalAddressId

    if (parsed.addressId) {
      const existingAddress = await prisma.address.findFirst({
        where: {
          id: parsed.addressId,
          userId: req.user.id,
        },
      })

      if (!existingAddress) {
        return res
          .status(404)
          .json({ error: 'Endereço não encontrado para este usuário' })
      }

      finalAddressId = existingAddress.id
    } else {
      const createdAddress = await prisma.address.create({
        data: {
          user: {
            connect: { id: req.user.id },
          },
          fullName: parsed.address.fullName,
          phone: parsed.address.phone,
          street: parsed.address.street,
          number: parsed.address.number,
          district: parsed.address.district,
          city: parsed.address.city,
          state: parsed.address.state,
          zip: parsed.address.zip,
          complement: parsed.address.complement,
        },
      })

      finalAddressId = createdAddress.id
    }

    const total = calculateOrderTotal(cart.items)

    const finalizedOrder = await prisma.order.update({
      where: { id: cart.id },
      data: {
        status: 'CRIADO',
        total,
        address: {
          connect: { id: finalAddressId },
        },
      },
      include: {
        address: true,
        items: {
          include: {
            product: true,
          },
          orderBy: { id: 'asc' },
        },
      },
    })

    return res.json(finalizedOrder)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res
        .status(400)
        .json({ error: 'Dados inválidos', details: error.issues })
    }

    return res.status(500).json({ error: 'Erro interno ao finalizar compra' })
  }
}

async function listOrders(req, res) {
  try {
    const orders = await prisma.order.findMany({
      where: {
        userId: req.user.id,
        status: {
          not: 'CARRINHO',
        },
      },
      include: {
        address: true,
        items: {
          include: {
            product: true,
          },
          orderBy: { id: 'asc' },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    return res.json(orders)
  } catch {
    return res.status(500).json({ error: 'Erro interno ao listar pedidos' })
  }
}

module.exports = {
  finalizeCheckout,
  listOrders,
}
