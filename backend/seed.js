// Script de seed para adicionar produtos de exemplo
require('dotenv/config')
const prisma = require('./src/lib/prisma')
const path = require('path')
const fs = require('fs')

async function seed() {
  console.log('🌱 Iniciando seed de produtos...')

  // Verifica se já existem produtos
  const existingCount = await prisma.product.count()

  if (existingCount > 0) {
    console.log(`⚠️  Já existem ${existingCount} produto(s) no banco.`)
    const readline = require('readline').createInterface({
      input: process.stdin,
      output: process.stdout,
    })

    const answer = await new Promise((resolve) => {
      readline.question('Deseja adicionar mais produtos? (s/n): ', resolve)
    })
    readline.close()

    if (answer.toLowerCase() !== 's') {
      console.log('❌ Seed cancelado.')
      process.exit(0)
    }
  }

  // Cria diretório de uploads se não existir
  const uploadsDir = path.join(__dirname, 'uploads')
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true })
  }

  // Produtos de exemplo (usando imagens placeholder)
  const products = [
    {
      name: 'Notebook Dell Inspiron',
      description:
        'Notebook Dell Inspiron 15, Intel Core i5, 8GB RAM, SSD 256GB, tela Full HD 15.6"',
      price: 2999.9,
      imagePath: '/uploads/placeholder-notebook.jpg',
    },
    {
      name: 'Mouse Gamer RGB',
      description:
        'Mouse Gamer com iluminação RGB, 7 botões programáveis, DPI ajustável até 6400',
      price: 129.9,
      imagePath: '/uploads/placeholder-mouse.jpg',
    },
    {
      name: 'Teclado Mecânico',
      description:
        'Teclado mecânico switch blue, iluminação RGB, layout ABNT2, cabo destacável',
      price: 299.9,
      imagePath: '/uploads/placeholder-keyboard.jpg',
    },
    {
      name: 'Headset Gamer',
      description:
        'Headset Gamer 7.1 surround virtual, microfone removível, almofadas confortáveis',
      price: 249.9,
      imagePath: '/uploads/placeholder-headset.jpg',
    },
    {
      name: 'Monitor 24" Full HD',
      description:
        'Monitor LED 24 polegadas, resolução Full HD 1920x1080, frequência 75Hz, HDMI',
      price: 699.9,
      imagePath: '/uploads/placeholder-monitor.jpg',
    },
    {
      name: 'Webcam 1080p',
      description:
        'Webcam Full HD 1080p, microfone embutido, foco automático, ideal para home office',
      price: 179.9,
      imagePath: '/uploads/placeholder-webcam.jpg',
    },
  ]

  for (const productData of products) {
    const product = await prisma.product.create({
      data: {
        ...productData,
        active: true,
      },
    })
    console.log(`✅ Produto criado: ${product.name} (ID: ${product.id})`)
  }

  console.log(`\n🎉 Seed completo! ${products.length} produtos adicionados.`)
  console.log(
    '\n⚠️  NOTA: As imagens são placeholders. Use a interface Admin para adicionar produtos com imagens reais.\n',
  )
}

seed()
  .catch((error) => {
    console.error('❌ Erro no seed:', error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
