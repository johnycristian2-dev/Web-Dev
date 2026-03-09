// Cliente ORM do Prisma.
const { PrismaClient } = require('@prisma/client')
// Adapter PostgreSQL exigido no runtime do Prisma 7.
const { PrismaPg } = require('@prisma/adapter-pg')
// Driver nativo PostgreSQL usado pelo adapter.
const { Pool } = require('pg')

// Lê URL do banco a partir das variáveis de ambiente.
const connectionString = process.env.DATABASE_URL

// Impede inicialização sem configuração mínima de banco.
if (!connectionString) {
  throw new Error('DATABASE_URL não definida no ambiente')
}

// Cria pool de conexões com o PostgreSQL.
const pool = new Pool({
  connectionString,
})

// Cria adapter Prisma baseado no pool do driver pg.
const adapter = new PrismaPg(pool)

// Instância única do Prisma Client para uso na aplicação inteira.
const prisma = new PrismaClient({
  adapter,
})

// Exporta instância para controllers e serviços.
module.exports = prisma
