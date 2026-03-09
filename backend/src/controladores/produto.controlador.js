// Validação de payload para criação de produto.
const { z } = require('zod')
// Cliente Prisma para acesso à tabela Product.
const prisma = require('../biblioteca/prisma')

// Regras de validação do body no create.
const createProductSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().min(3).max(2000),
  price: z.coerce.number().positive(),
  active: z
    .preprocess((value) => {
      if (value === undefined || value === null || value === '') return true
      if (value === true || value === 'true') return true
      if (value === false || value === 'false') return false
      return value
    }, z.boolean())
    .optional(),
})

const updateProductSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().min(3).max(2000).optional(),
  price: z.coerce.number().positive().optional(),
  active: z
    .preprocess((value) => {
      if (value === undefined || value === null || value === '')
        return undefined
      if (value === true || value === 'true') return true
      if (value === false || value === 'false') return false
      return value
    }, z.boolean())
    .optional(),
})

const reviewPayloadSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  comment: z
    .string()
    .trim()
    .max(500)
    .optional()
    .transform((value) => (value ? value : null)),
})

function mapProductWithReviewStats(product) {
  const ratings = product.reviews?.map((review) => review.rating) || []
  const reviewsCount = ratings.length
  const reviewsAverage = reviewsCount
    ? Number(
        (
          ratings.reduce((total, rating) => total + rating, 0) / reviewsCount
        ).toFixed(1),
      )
    : 0

  const { reviews, ...productData } = product

  return {
    ...productData,
    reviewStats: {
      average: reviewsAverage,
      count: reviewsCount,
    },
  }
}

// Cria produto novo com imagem obrigatória.
async function createProduct(req, res) {
  try {
    // Valida campos textuais e numéricos do formulário.
    const parsed = createProductSchema.parse(req.body)

    // Arquivo deve ser enviado no campo image (multipart/form-data).
    if (!req.file) {
      return res.status(400).json({ error: 'Imagem do produto é obrigatória' })
    }

    // Persiste produto no banco, incluindo caminho público da imagem.
    const product = await prisma.product.create({
      data: {
        name: parsed.name,
        description: parsed.description,
        price: parsed.price,
        imagePath: `/uploads/${req.file.filename}`,
        active: parsed.active,
      },
    })

    return res.status(201).json(product)
  } catch (error) {
    // Erro de validação de entrada.
    if (error instanceof z.ZodError) {
      return res
        .status(400)
        .json({ error: 'Dados inválidos', details: error.issues })
    }

    // Erro inesperado no processo de criação.
    return res.status(500).json({ error: 'Erro interno ao criar produto' })
  }
}

// Atualiza parâmetros de um produto existente.
async function updateProduct(req, res) {
  try {
    const id = Number(req.params.id)

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID inválido' })
    }

    const parsed = updateProductSchema.parse(req.body)

    const existingProduct = await prisma.product.findUnique({
      where: { id },
    })

    if (!existingProduct) {
      return res.status(404).json({ error: 'Produto não encontrado' })
    }

    const updateData = {}

    if (parsed.name !== undefined) updateData.name = parsed.name
    if (parsed.description !== undefined) {
      updateData.description = parsed.description
    }
    if (parsed.price !== undefined) updateData.price = parsed.price
    if (parsed.active !== undefined) updateData.active = parsed.active
    if (req.file) {
      updateData.imagePath = `/uploads/${req.file.filename}`
    }

    if (Object.keys(updateData).length === 0) {
      return res
        .status(400)
        .json({ error: 'Envie ao menos um parâmetro para atualizar' })
    }

    const product = await prisma.product.update({
      where: { id },
      data: updateData,
    })

    return res.json(product)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res
        .status(400)
        .json({ error: 'Dados inválidos', details: error.issues })
    }

    return res.status(500).json({ error: 'Erro interno ao atualizar produto' })
  }
}

// Lista produtos ativos para vitrine pública.
async function listProducts(req, res) {
  try {
    // Ordena pelos mais recentes primeiro.
    const products = await prisma.product.findMany({
      where: { active: true },
      orderBy: { createdAt: 'desc' },
      include: {
        reviews: {
          select: {
            rating: true,
          },
        },
      },
    })

    return res.json(products.map(mapProductWithReviewStats))
  } catch {
    return res.status(500).json({ error: 'Erro interno ao listar produtos' })
  }
}

// Busca um produto específico pelo id.
async function getProductById(req, res) {
  try {
    // Converte e valida id de rota.
    const id = Number(req.params.id)

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID inválido' })
    }

    // Busca apenas produto ativo.
    const product = await prisma.product.findFirst({
      where: { id, active: true },
      include: {
        reviews: {
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            rating: true,
            comment: true,
            createdAt: true,
            user: {
              select: {
                id: true,
                nickname: true,
                avatarPath: true,
              },
            },
          },
        },
      },
    })

    if (!product) {
      return res.status(404).json({ error: 'Produto não encontrado' })
    }

    return res.json(mapProductWithReviewStats(product))
  } catch {
    return res.status(500).json({ error: 'Erro interno ao buscar produto' })
  }
}

async function listProductReviews(req, res) {
  try {
    const productId = Number(req.params.id)

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({ error: 'ID inválido' })
    }

    const product = await prisma.product.findFirst({
      where: { id: productId, active: true },
      select: {
        id: true,
      },
    })

    if (!product) {
      return res.status(404).json({ error: 'Produto não encontrado' })
    }

    const reviews = await prisma.productReview.findMany({
      where: { productId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        rating: true,
        comment: true,
        createdAt: true,
        user: {
          select: {
            id: true,
            nickname: true,
            avatarPath: true,
          },
        },
      },
    })

    const reviewsCount = reviews.length
    const reviewsAverage = reviewsCount
      ? Number(
          (
            reviews.reduce((total, review) => total + review.rating, 0) /
            reviewsCount
          ).toFixed(1),
        )
      : 0

    return res.json({
      reviewStats: {
        average: reviewsAverage,
        count: reviewsCount,
      },
      reviews,
    })
  } catch {
    return res
      .status(500)
      .json({ error: 'Erro interno ao listar avaliações do produto' })
  }
}

async function createOrUpdateProductReview(req, res) {
  try {
    const productId = Number(req.params.id)

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({ error: 'ID inválido' })
    }

    const parsed = reviewPayloadSchema.parse(req.body)

    const product = await prisma.product.findFirst({
      where: { id: productId, active: true },
      select: { id: true },
    })

    if (!product) {
      return res.status(404).json({ error: 'Produto não encontrado' })
    }

    const savedReview = await prisma.productReview.upsert({
      where: {
        userId_productId: {
          userId: req.user.id,
          productId,
        },
      },
      create: {
        userId: req.user.id,
        productId,
        rating: parsed.rating,
        comment: parsed.comment,
      },
      update: {
        rating: parsed.rating,
        comment: parsed.comment,
      },
      select: {
        id: true,
        rating: true,
        comment: true,
        createdAt: true,
        updatedAt: true,
        user: {
          select: {
            id: true,
            nickname: true,
            avatarPath: true,
          },
        },
      },
    })

    return res.status(201).json(savedReview)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res
        .status(400)
        .json({ error: 'Dados inválidos', details: error.issues })
    }

    return res
      .status(500)
      .json({ error: 'Erro interno ao salvar avaliação do produto' })
  }
}

// Exporta handlers para uso nas rotas de produto.
module.exports = {
  createProduct,
  updateProduct,
  listProducts,
  getProductById,
  listProductReviews,
  createOrUpdateProductReview,
}
