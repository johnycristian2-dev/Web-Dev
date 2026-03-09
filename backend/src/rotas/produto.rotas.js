// Router de endpoints de produto.
const { Router } = require('express')
// Middleware para upload multipart/form-data.
const multer = require('multer')
// Utilitários para manipulação de nome/extensão de arquivo.
const path = require('path')
// Middleware de autenticação para rotas protegidas.
const intermediarioAutenticacao = require('../intermediarios/autenticacao')
// Middleware de autorização para rotas exclusivas de admin.
const intermediarioAdmin = require('../intermediarios/admin')
// Controllers do domínio de produtos.
const {
  createProduct,
  updateProduct,
  listProducts,
  getProductById,
  listProductReviews,
  createOrUpdateProductReview,
} = require('../controladores/produto.controlador')

// Instância do roteador de produtos.
const produtoRotas = Router()

// Define como e onde o multer salva imagens em disco.
const storage = multer.diskStorage({
  // Pasta destino dos uploads.
  destination: 'uploads',
  // Gera nome de arquivo seguro e único.
  filename: (req, file, callback) => {
    const extension = path.extname(file.originalname)
    const safeBaseName = path
      .basename(file.originalname, extension)
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '-')
      .slice(0, 40)
    callback(null, `${Date.now()}-${safeBaseName}${extension}`)
  },
})

// Configura upload com limite de tamanho e filtro por tipo de arquivo.
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    // Permite somente arquivos cujo mime type começa com image/.
    if (file.mimetype.startsWith('image/')) {
      callback(null, true)
      return
    }
    // Rejeita arquivos que não sejam imagem.
    callback(new Error('Apenas arquivos de imagem são permitidos'))
  },
})

// Lista produtos (rota pública).
produtoRotas.get('/', listProducts)
// Lista avaliações de um produto (rota pública).
produtoRotas.get('/:id/reviews', listProductReviews)
// Cria/atualiza avaliação do usuário autenticado para um produto.
produtoRotas.post(
  '/:id/reviews',
  intermediarioAutenticacao,
  createOrUpdateProductReview,
)
// Detalhe de produto por id (rota pública).
produtoRotas.get('/:id', getProductById)
// Criação de produto (rota protegida + upload de imagem).
produtoRotas.post(
  '/',
  intermediarioAutenticacao,
  intermediarioAdmin,
  upload.single('image'),
  createProduct,
)
// Edição de produto por id (rota protegida + upload opcional de imagem).
produtoRotas.patch(
  '/:id',
  intermediarioAutenticacao,
  intermediarioAdmin,
  upload.single('image'),
  updateProduct,
)

// Exporta rotas para montagem no app principal.
module.exports = produtoRotas
