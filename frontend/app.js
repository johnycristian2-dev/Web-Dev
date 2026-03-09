import * as api from './api.js'

// State
let currentPage = 'auth'
let isAuthenticated = false

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  console.log('DOM loaded, initializing app...')
  checkAuth()
  setupEventListeners()
  console.log('App initialized')
})

// Check if user is authenticated
function checkAuth() {
  const token = api.obterToken()
  const user = api.obterUsuario()

  if (token && user) {
    isAuthenticated = true
    showApp(user)
    navigateTo('products')
  } else {
    isAuthenticated = false
    showAuth()
  }
}

// Show/Hide sections
function showAuth() {
  document.getElementById('auth-page').classList.add('active')
  document.getElementById('main-nav').style.display = 'none'
  document.getElementById('user-info').style.display = 'none'
}

function showApp(user) {
  console.log('Showing app for user:', user.nickname)
  document.getElementById('auth-page').classList.remove('active')
  document.getElementById('main-nav').style.display = 'flex'
  document.getElementById('user-info').style.display = 'block'
  document.getElementById('user-nickname').textContent = user.nickname
  updateCartCount()
}

// Navigation
function navigateTo(page) {
  console.log('Navigating to:', page)

  // Remove active from all pages and nav buttons
  document
    .querySelectorAll('.page')
    .forEach((p) => p.classList.remove('active'))
  document
    .querySelectorAll('.nav-btn')
    .forEach((btn) => btn.classList.remove('active'))

  // Add active to selected page
  const pageElement = document.getElementById(`${page}-page`)
  console.log('Page element:', pageElement)

  if (pageElement) {
    pageElement.classList.add('active')
    currentPage = page
    console.log('Page activated:', page)
  } else {
    console.error('Page element not found:', `${page}-page`)
  }

  // Add active to nav button
  const navBtn = document.querySelector(`[data-page="${page}"]`)
  if (navBtn) {
    navBtn.classList.add('active')
  }

  // Load page content
  loadPageContent(page)
}

// Load page content
function loadPageContent(page) {
  switch (page) {
    case 'products':
      loadProducts()
      break
    case 'cart':
      loadCart()
      break
    case 'chat':
      loadChat()
      break
    case 'admin':
      // Admin page doesn't need loading, just shows the form
      break
    case 'profile':
      loadProfile()
      break
  }
}

// Setup Event Listeners
function setupEventListeners() {
  console.log('Setting up event listeners...')

  // Login form
  document.getElementById('login-form').addEventListener('submit', handleLogin)

  // Register form
  document
    .getElementById('register-form')
    .addEventListener('submit', handleRegister)

  // Navigation
  document.querySelectorAll('.nav-btn[data-page]').forEach((btn) => {
    btn.addEventListener('click', () => {
      navigateTo(btn.dataset.page)
    })
  })

  // Logout
  document.getElementById('logout-btn').addEventListener('click', handleLogout)

  // Checkout buttons
  document
    .getElementById('finalize-btn')
    ?.addEventListener('click', showCheckoutForm)
  document
    .getElementById('cancel-checkout')
    ?.addEventListener('click', hideCheckoutForm)
  document
    .getElementById('address-form')
    ?.addEventListener('submit', handleCheckout)

  // Chat form
  document
    .getElementById('chat-form')
    .addEventListener('submit', handleSendMessage)

  // Product form
  document
    .getElementById('product-form')
    .addEventListener('submit', handleCreateProduct)

  // Profile form
  document
    .getElementById('profile-info-form')
    .addEventListener('submit', handleProfileInfoSubmit)
  document
    .getElementById('profile-password-form')
    .addEventListener('submit', handlePasswordChange)
  document.getElementById('avatar-btn').addEventListener('click', () => {
    document.getElementById('avatar-input').click()
  })
  document
    .getElementById('avatar-input')
    .addEventListener('change', handleAvatarChange)
}

// Auth tab switching
function switchAuthTab(tab) {
  console.log('Switching to tab:', tab)

  // Remove active de todos os botões
  const loginTab = document.getElementById('login-tab')
  const registerTab = document.getElementById('register-tab')

  loginTab.classList.remove('active')
  registerTab.classList.remove('active')

  // Adiciona active no botão correto
  if (tab === 'login') {
    loginTab.classList.add('active')
  } else {
    registerTab.classList.add('active')
  }

  // Mostra/esconde formulários
  const loginForm = document.getElementById('login-form')
  const registerForm = document.getElementById('register-form')

  if (tab === 'login') {
    loginForm.style.display = 'block'
    registerForm.style.display = 'none'
  } else if (tab === 'register') {
    loginForm.style.display = 'none'
    registerForm.style.display = 'block'
  }

  console.log('Login form display:', loginForm.style.display)
  console.log('Register form display:', registerForm.style.display)
}

// Torna a função global para ser acessada pelo onclick
window.switchAuthTab = switchAuthTab

// Handle Login
async function handleLogin(e) {
  e.preventDefault()

  const nickname = document.getElementById('login-nickname').value
  const password = document.getElementById('login-password').value
  const errorEl = document.getElementById('login-error')

  errorEl.textContent = ''
  errorEl.classList.remove('show')

  try {
    console.log('Attempting login...')
    const data = await api.entrar(nickname, password)
    console.log('Login successful:', data.user.nickname)

    api.definirToken(data.token)
    api.definirUsuario(data.user)

    isAuthenticated = true
    showApp(data.user)
    console.log('Navigating to products...')
    navigateTo('products')
    console.log('Navigation complete')
  } catch (error) {
    console.error('Login error:', error)
    errorEl.textContent = error.message
    errorEl.classList.add('show')
  }
}

// Handle Register
async function handleRegister(e) {
  e.preventDefault()

  const nickname = document.getElementById('register-nickname').value
  const email = document.getElementById('register-email').value
  const password = document.getElementById('register-password').value
  const errorEl = document.getElementById('register-error')

  errorEl.textContent = ''
  errorEl.classList.remove('show')

  try {
    const data = await api.registrar(nickname, password, email || undefined)
    api.definirToken(data.token)
    api.definirUsuario(data.user)

    isAuthenticated = true
    showApp(data.user)
    navigateTo('products')
  } catch (error) {
    errorEl.textContent = error.message
    errorEl.classList.add('show')
  }
}

// Handle Logout
function handleLogout() {
  api.limparToken()
  api.limparUsuario()
  isAuthenticated = false

  // Reset forms
  document.getElementById('login-form').reset()
  document.getElementById('register-form').reset()

  showAuth()
  switchAuthTab('login')
}

// Load Products
async function loadProducts() {
  const grid = document.getElementById('products-grid')
  grid.innerHTML = '<div class="loading">Carregando produtos...</div>'

  try {
    const products = await api.obterProdutos()

    if (products.length === 0) {
      grid.innerHTML =
        '<div class="empty-cart">Nenhum produto disponível no momento.</div>'
      return
    }

    grid.innerHTML = products
      .map(
        (product) => `
      <div class="product-card">
        <div class="product-image-wrap">
          <img src="http://localhost:3333${product.imagePath}" alt="${product.name}" class="product-image" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22280%22 height=%22200%22%3E%3Crect fill=%22%23eee%22 width=%22280%22 height=%22200%22/%3E%3Ctext fill=%22%23999%22 x=%2250%25%22 y=%2250%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22%3ESem imagem%3C/text%3E%3C/svg%3E'">
          <span class="product-chip">✨ Destaque</span>
        </div>
        <div class="product-info">
          <div class="product-name-row">
            <div class="product-name">${product.name}</div>
            <span class="product-name-icon">💊</span>
          </div>
          <div class="product-description">${product.description || 'Sem descrição.'}</div>
          <div class="product-price">R$ ${product.price.toFixed(2)}</div>
          <div class="product-add">
            <input type="number" min="1" value="1" id="qty-${product.id}">
            <button class="btn btn-primary btn-small" onclick="window.addToCart(${product.id})">
              🛒 Adicionar
            </button>
          </div>
        </div>
      </div>
    `,
      )
      .join('')
  } catch (error) {
    grid.innerHTML = `<div class="error-message show">Erro ao carregar produtos: ${error.message}</div>`
  }
}

// Add to Cart (global function for onclick)
window.addToCart = async function (productId) {
  const qtyInput = document.getElementById(`qty-${productId}`)
  const qty = parseInt(qtyInput.value) || 1

  try {
    await api.adicionarAoCarrinho(productId, qty)
    qtyInput.value = '1'
    updateCartCount()
    alert('Produto adicionado ao carrinho!')
  } catch (error) {
    alert('Erro ao adicionar produto: ' + error.message)
  }
}

// Update Cart Count
async function updateCartCount() {
  try {
    const cart = await api.obterCarrinho()
    const count = cart.items?.length || 0
    document.getElementById('cart-count').textContent = count
  } catch (error) {
    console.error('Erro ao atualizar contador do carrinho:', error)
  }
}

// Load Cart
async function loadCart() {
  const content = document.getElementById('cart-content')
  const summary = document.getElementById('cart-summary')

  content.innerHTML = '<div class="loading">Carregando carrinho...</div>'
  summary.style.display = 'none'
  hideCheckoutForm()

  try {
    const cart = await api.obterCarrinho()
    updateCartCount()

    if (!cart.items || cart.items.length === 0) {
      content.innerHTML =
        '<div class="empty-cart">Seu carrinho está vazio.</div>'
      return
    }

    content.innerHTML = `
      <div class="cart-items">
        ${cart.items
          .map(
            (item) => `
          <div class="cart-item">
            <img src="http://localhost:3333${item.product.imagePath}" alt="${item.product.name}" class="cart-item-image" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2280%22 height=%2280%22%3E%3Crect fill=%22%23eee%22 width=%2280%22 height=%2280%22/%3E%3C/svg%3E'">
            <div class="cart-item-info">
              <div class="cart-item-name">${item.product.name}</div>
              <div class="cart-item-price">R$ ${item.unitPrice.toFixed(2)} x ${item.qty} = R$ ${(item.unitPrice * item.qty).toFixed(2)}</div>
              <div class="cart-item-controls">
                <input type="number" min="0" value="${item.qty}" id="item-qty-${item.id}">
                <button class="btn btn-secondary btn-small" onclick="window.updateItem(${item.id})">
                  Atualizar
                </button>
                <button class="btn btn-danger btn-small" onclick="window.removeItem(${item.id})">
                  Remover
                </button>
              </div>
            </div>
          </div>
        `,
          )
          .join('')}
      </div>
    `

    document.getElementById('cart-total').textContent =
      `R$ ${cart.total.toFixed(2)}`
    summary.style.display = 'block'
  } catch (error) {
    content.innerHTML = `<div class="error-message show">Erro ao carregar carrinho: ${error.message}</div>`
  }
}

// Update Cart Item (global function)
window.updateItem = async function (itemId) {
  const qtyInput = document.getElementById(`item-qty-${itemId}`)
  const qty = parseInt(qtyInput.value)

  if (qty < 0) {
    alert('Quantidade inválida')
    return
  }

  try {
    await api.atualizarItemCarrinho(itemId, qty)
    loadCart()
  } catch (error) {
    alert('Erro ao atualizar item: ' + error.message)
  }
}

// Remove Cart Item (global function)
window.removeItem = async function (itemId) {
  if (!confirm('Deseja remover este item do carrinho?')) {
    return
  }

  try {
    await api.removerItemCarrinho(itemId)
    loadCart()
  } catch (error) {
    alert('Erro ao remover item: ' + error.message)
  }
}

// Show/Hide Checkout Form
function showCheckoutForm() {
  document.getElementById('checkout-form').style.display = 'block'
  document.getElementById('finalize-btn').style.display = 'none'
}

function hideCheckoutForm() {
  document.getElementById('checkout-form').style.display = 'none'
  document.getElementById('finalize-btn').style.display = 'block'
  document.getElementById('address-form').reset()
}

// Handle Checkout
async function handleCheckout(e) {
  e.preventDefault()

  const address = {
    fullName: document.getElementById('fullName').value,
    phone: document.getElementById('phone').value,
    street: document.getElementById('street').value,
    number: document.getElementById('number').value,
    district: document.getElementById('district').value,
    city: document.getElementById('city').value,
    state: document.getElementById('state').value.toUpperCase(),
    zip: document.getElementById('zip').value,
    complement: document.getElementById('complement').value || undefined,
  }

  const errorEl = document.getElementById('checkout-error')
  errorEl.textContent = ''
  errorEl.classList.remove('show')

  try {
    const order = await api.finalizarCheckout(address)
    alert(`Pedido finalizado com sucesso! ID: ${order.id}`)
    hideCheckoutForm()
    loadCart()
  } catch (error) {
    errorEl.textContent = error.message
    errorEl.classList.add('show')
  }
}

// Load Chat
let chatInterval = null

async function loadChat() {
  const container = document.getElementById('messages-container')
  container.innerHTML = '<div class="loading">Carregando mensagens...</div>'

  try {
    await refreshMessages()

    // Auto-refresh every 3 seconds
    if (chatInterval) clearInterval(chatInterval)
    chatInterval = setInterval(() => {
      if (currentPage === 'chat') {
        refreshMessages()
      }
    }, 3000)
  } catch (error) {
    container.innerHTML = `<div class="error-message show">Erro ao carregar chat: ${error.message}</div>`
  }
}

async function refreshMessages() {
  try {
    const messages = await api.obterMensagens()
    const container = document.getElementById('messages-container')

    if (messages.length === 0) {
      container.innerHTML =
        '<div class="empty-cart">Nenhuma mensagem ainda. Seja o primeiro a enviar!</div>'
      return
    }

    const scrollAtBottom =
      container.scrollHeight - container.scrollTop === container.clientHeight

    container.innerHTML = messages
      .map(
        (msg) => `
      <div class="message">
        <div class="message-avatar-section">
          <img 
            src="${msg.user.avatarPath ? 'http://localhost:3333' + msg.user.avatarPath : 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2240%22 height=%2240%22%3E%3Ccircle cx=%2220%22 cy=%2220%22 r=%2220%22 fill=%22%23e0e0e0%22/%3E%3Ctext fill=%22%23999%22 x=%2250%25%22 y=%2250%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 font-size=%228%22%3E👤%3C/text%3E%3C/svg%3E'}" 
            alt="${msg.user.nickname}" 
            class="message-avatar"
          />
        </div>
        <div class="message-content">
          <div class="message-header">
            <span class="message-user">${msg.user.nickname}</span>
            <span class="message-time">${new Date(msg.createdAt).toLocaleString('pt-BR')}</span>
          </div>
          <div class="message-text">${escapeHtml(msg.text)}</div>
        </div>
      </div>
    `,
      )
      .join('')

    // Scroll to bottom if was at bottom
    if (scrollAtBottom || messages.length <= 10) {
      container.scrollTop = container.scrollHeight
    }
  } catch (error) {
    console.error('Erro ao atualizar mensagens:', error)
  }
}

// Handle Send Message
async function handleSendMessage(e) {
  e.preventDefault()

  const input = document.getElementById('message-input')
  const text = input.value.trim()

  if (!text) return

  try {
    await api.enviarMensagem(text)
    input.value = ''
    await refreshMessages()
  } catch (error) {
    alert('Erro ao enviar mensagem: ' + error.message)
  }
}

// Utility function to escape HTML
function escapeHtml(text) {
  const div = document.createElement('div')
  div.textContent = text
  return div.innerHTML
}

// Handle Create Product
async function handleCreateProduct(e) {
  e.preventDefault()

  const name = document.getElementById('product-name').value
  const description = document.getElementById('product-description').value
  const price = document.getElementById('product-price').value
  const imageFile = document.getElementById('product-image').files[0]

  const errorEl = document.getElementById('product-error')
  const successEl = document.getElementById('product-success')

  errorEl.textContent = ''
  errorEl.classList.remove('show')
  successEl.style.display = 'none'

  if (!imageFile) {
    errorEl.textContent = 'Por favor, selecione uma imagem'
    errorEl.classList.add('show')
    return
  }

  const formData = new FormData()
  formData.append('name', name)
  formData.append('description', description)
  formData.append('price', price)
  formData.append('image', imageFile)

  try {
    const product = await api.criarProduto(formData)

    successEl.className = 'success-message'
    successEl.textContent = `Produto "${product.name}" criado com sucesso! ID: ${product.id}`
    successEl.style.display = 'block'

    // Reset form
    document.getElementById('product-form').reset()

    // Scroll to top to show success message
    window.scrollTo({ top: 0, behavior: 'smooth' })
  } catch (error) {
    errorEl.textContent = error.message
    errorEl.classList.add('show')
  }
}

// Load Profile
async function loadProfile() {
  console.log('Loading profile...')
  try {
    const profile = await api.obterPerfil()
    console.log('Profile loaded:', profile)

    // Preencher header
    document.getElementById('profile-nickname').textContent = profile.nickname
    document.getElementById('profile-email').textContent = profile.email

    // Preencher avatar
    if (profile.avatarPath) {
      document.getElementById('avatar-preview').src =
        `http://localhost:3333${profile.avatarPath}`
    }

    // Preencher formulário de informações
    document.getElementById('profile-edit-nickname').value = profile.nickname
    document.getElementById('profile-edit-email').value = profile.email
    document.getElementById('profile-edit-location').value =
      profile.location || ''
    document.getElementById('profile-edit-about').value = profile.about || ''

    // Limpar mensagens de erro/sucesso
    document.getElementById('profile-info-error').textContent = ''
    document.getElementById('profile-info-error').classList.remove('show')
    document.getElementById('profile-password-error').textContent = ''
    document.getElementById('profile-password-error').classList.remove('show')
  } catch (error) {
    console.error('Error loading profile:', error)
    alert('Erro ao carregar perfil: ' + error.message)
  }
}

// Trocar aba de perfil
window.switchProfileTab = function (tab) {
  const infoForm = document.getElementById('profile-info-form')
  const passwordForm = document.getElementById('profile-password-form')
  const tabs = document.querySelectorAll('.profile-tab-btn')

  tabs.forEach((t) => t.classList.remove('active'))

  if (tab === 'info') {
    infoForm.style.display = 'block'
    passwordForm.style.display = 'none'
    tabs[0].classList.add('active')
  } else if (tab === 'password') {
    infoForm.style.display = 'none'
    passwordForm.style.display = 'block'
    tabs[1].classList.add('active')
  }
}

// Handle Profile Info Submit
async function handleProfileInfoSubmit(e) {
  e.preventDefault()

  const nickname = document.getElementById('profile-edit-nickname').value
  const email = document.getElementById('profile-edit-email').value
  const location = document.getElementById('profile-edit-location').value
  const about = document.getElementById('profile-edit-about').value
  const errorEl = document.getElementById('profile-info-error')
  const successEl = document.getElementById('profile-info-success')

  errorEl.textContent = ''
  errorEl.classList.remove('show')
  successEl.style.display = 'none'

  try {
    const data = {}
    if (nickname) data.nickname = nickname
    if (email) data.email = email
    if (location) data.location = location
    if (about) data.about = about

    const updated = await api.atualizarPerfil(data)
    console.log('Profile updated:', updated)

    // Atualizar header
    document.getElementById('profile-nickname').textContent = updated.nickname
    document.getElementById('profile-email').textContent = updated.email

    // Atualizar user info no localStorage
    const user = api.obterUsuario()
    user.nickname = updated.nickname
    api.definirUsuario(user)

    successEl.className = 'success-message'
    successEl.textContent = 'Perfil atualizado com sucesso!'
    successEl.style.display = 'block'

    setTimeout(() => {
      successEl.style.display = 'none'
    }, 3000)
  } catch (error) {
    console.error('Error updating profile:', error)
    errorEl.textContent = error.message
    errorEl.classList.add('show')
  }
}

// Handle Avatar Change
async function handleAvatarChange(e) {
  const file = e.target.files[0]
  if (!file) return

  try {
    const formData = new FormData()
    formData.append('avatar', file)

    const updated = await api.enviarAvatarFoto(formData)
    console.log('Avatar updated:', updated)

    // Atualizar preview
    const reader = new FileReader()
    reader.onload = function (event) {
      document.getElementById('avatar-preview').src = event.target.result
    }
    reader.readAsDataURL(file)

    // Reset input
    document.getElementById('avatar-input').value = ''

    alert('Avatar atualizado com sucesso!')
  } catch (error) {
    console.error('Error uploading avatar:', error)
    alert('Erro ao fazer upload do avatar: ' + error.message)
  }
}

// Handle Password Change
async function handlePasswordChange(e) {
  e.preventDefault()

  const currentPassword = document.getElementById(
    'profile-current-password',
  ).value
  const newPassword = document.getElementById('profile-new-password').value
  const confirmPassword = document.getElementById(
    'profile-confirm-password',
  ).value
  const errorEl = document.getElementById('profile-password-error')
  const successEl = document.getElementById('profile-password-success')

  errorEl.textContent = ''
  errorEl.classList.remove('show')
  successEl.style.display = 'none'

  if (newPassword !== confirmPassword) {
    errorEl.textContent = 'As senhas não conferem'
    errorEl.classList.add('show')
    return
  }

  try {
    await api.mudarSenha(currentPassword, newPassword, confirmPassword)
    console.log('Password changed successfully')

    successEl.className = 'success-message'
    successEl.textContent = 'Senha alterada com sucesso!'
    successEl.style.display = 'block'

    // Reset form
    document.getElementById('profile-password-form').reset()

    setTimeout(() => {
      successEl.style.display = 'none'
    }, 3000)
  } catch (error) {
    console.error('Error changing password:', error)
    errorEl.textContent = error.message
    errorEl.classList.add('show')
  }
}
