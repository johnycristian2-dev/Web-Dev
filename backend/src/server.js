// Carrega variáveis de ambiente do arquivo .env antes de iniciar a aplicação.
require('dotenv/config')
// Importa a instância do app Express configurada em src/app.js.
const app = require('./app')

// Define a porta padrão da API caso PORT não exista no ambiente.
const port = Number(process.env.PORT || 3333)

// Inicializa o servidor HTTP.
app.listen(port, () => {
  // Log simples para facilitar validação local durante desenvolvimento.
  console.log(`API rodando em http://localhost:${port}`)
})
