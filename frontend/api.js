// Configuração da API
const URL_API = 'http://localhost:3333'

// Gerenciamento de token
export function obterToken() {
  return localStorage.getItem('token')
}

export function definirToken(token) {
  localStorage.setItem('token', token)
}

export function limparToken() {
  localStorage.removeItem('token')
}

export function obterUsuario() {
  const user = localStorage.getItem('user')
  return user ? JSON.parse(user) : null
}

export function definirUsuario(user) {
  localStorage.setItem('user', JSON.stringify(user))
}

export function limparUsuario() {
  localStorage.removeItem('user')
}

// Função auxiliar para fazer requisições
async function requisicao(endpoint, options = {}) {
  const token = obterToken()

  const headers = {
    ...options.headers,
  }

  // Adiciona token se existir e não for FormData
  if (token && !(options.body instanceof FormData)) {
    headers['Authorization'] = `Bearer ${token}`
  } else if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  // Adiciona Content-Type para JSON se não for FormData
  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
  }

  const config = {
    ...options,
    headers,
  }

  const response = await fetch(`${URL_API}${endpoint}`, config)

  // Se não há conteúdo, retorna null
  if (response.status === 204) {
    return null
  }

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.error || 'Erro na requisição')
  }

  return data
}

// Auth
export async function registrar(nickname, password, email) {
  const body = { nickname, password }
  if (email) body.email = email

  return requisicao('/auth/register', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export async function entrar(nickname, password) {
  return requisicao('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ nickname, password }),
  })
}

// Produtos
export async function obterProdutos() {
  return requisicao('/products')
}

export async function criarProduto(formData) {
  return requisicao('/products', {
    method: 'POST',
    body: formData, // FormData com name, description, price, image
  })
}

// Carrinho
export async function obterCarrinho() {
  return requisicao('/cart')
}

export async function adicionarAoCarrinho(productId, qty = 1) {
  return requisicao('/cart/items', {
    method: 'POST',
    body: JSON.stringify({ productId, qty }),
  })
}

export async function atualizarItemCarrinho(itemId, qty) {
  return requisicao(`/cart/items/${itemId}`, {
    method: 'PATCH',
    body: JSON.stringify({ qty }),
  })
}

export async function removerItemCarrinho(itemId) {
  return requisicao(`/cart/items/${itemId}`, {
    method: 'DELETE',
  })
}

// Checkout
export async function finalizarCheckout(address) {
  return requisicao('/checkout/finalize', {
    method: 'POST',
    body: JSON.stringify({ address }),
  })
}

// Chat
export async function obterMensagens(limit = 50) {
  return requisicao(`/chat/messages?limit=${limit}`)
}

export async function enviarMensagem(text) {
  return requisicao('/chat/messages', {
    method: 'POST',
    body: JSON.stringify({ text }),
  })
}

// Perfil
export async function obterPerfil() {
  return requisicao('/profile')
}

export async function atualizarPerfil(data) {
  return requisicao('/profile', {
    method: 'PATCH',
    body: JSON.stringify(data),
  })
}

export async function enviarAvatarFoto(formData) {
  return requisicao('/profile/upload-avatar', {
    method: 'POST',
    body: formData,
  })
}

export async function mudarSenha(
  currentPassword,
  newPassword,
  confirmPassword,
) {
  return requisicao('/profile/change-password', {
    method: 'POST',
    body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
  })
}
