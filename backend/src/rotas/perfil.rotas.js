// Framework para definir rotas
const express = require('express')
// Middleware de autenticação
const intermediarioAutenticacao = require('../intermediarios/autenticacao')
// Controlador de perfil
const controladorPerfil = require('../controladores/perfil.controlador')
// Upload de arquivos
const multer = require('multer')
const path = require('path')

// Configuração de armazenamento para avatares
const armazenamentoAvatar = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads')
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9)
    cb(null, 'avatar-' + uniqueSuffix + path.extname(file.originalname))
  },
})

const enviarAvatar = multer({
  storage: armazenamentoAvatar,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedMimes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true)
    } else {
      cb(new Error('Tipo de arquivo não permitido'))
    }
  },
})

const roteador = express.Router()

// Rotas protegidas por autenticação
roteador.post(
  '/upload-avatar',
  intermediarioAutenticacao,
  enviarAvatar.single('avatar'),
  controladorPerfil.uploadAvatar,
)
roteador.get('/', intermediarioAutenticacao, controladorPerfil.getProfile)
roteador.patch('/', intermediarioAutenticacao, controladorPerfil.updateProfile)
roteador.post(
  '/change-password',
  intermediarioAutenticacao,
  controladorPerfil.changePassword,
)

module.exports = roteador
