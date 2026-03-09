<script setup lang="ts">
import '../assets/css/main.css'

type AuthUser = {
  id: number
  nickname: string
  email: string
  avatarPath?: string | null
  role: string
  createdAt: string
}

type AuthResponse = {
  user: AuthUser
  token: string
}

type Product = {
  id: number
  name: string
  description: string
  price: number
  imagePath: string
  active?: boolean
  reviewStats?: {
    average: number
    count: number
  }
}

type ProductReview = {
  id: number
  rating: number
  comment: string | null
  createdAt: string
  user: {
    id: number
    nickname: string
    avatarPath: string | null
  }
}

type ProductReviewsResponse = {
  reviewStats: {
    average: number
    count: number
  }
  reviews: ProductReview[]
}

type ProductFormMode = 'create' | 'edit'

type CartItem = {
  id: number
  qty: number
  unitPrice: number
  product: Product
}

type Cart = {
  id: number | null
  status: string
  total: number
  items: CartItem[]
}

type Order = {
  id: number
  status: string
  total: number
  createdAt: string
  address: {
    fullName: string
    street: string
    number: string
    district: string
    city: string
    state: string
    zip: string
  } | null
  items: CartItem[]
}

type ChatMessage = {
  id: number
  text: string
  createdAt: string
  user: {
    id: number
    nickname: string
    avatarPath: string | null
  }
}

type Profile = {
  id: number
  nickname: string
  email: string
  avatarPath: string | null
  location: string | null
  about: string | null
  createdAt: string
}

const authTab = ref<'login' | 'register'>('login')
const currentPage = ref<
  | 'home'
  | 'auth'
  | 'products'
  | 'product-view'
  | 'product-editor'
  | 'cart'
  | 'checkout'
  | 'orders'
  | 'chat'
  | 'profile'
>('home')
const selectedCategory = ref('Todas')
const isSubmitting = ref(false)
const errorMessage = ref('')
const successMessage = ref('')
const currentUser = ref<AuthUser | null>(null)
const products = ref<Product[]>([])
const productsLoading = ref(false)
const productsError = ref('')
const cart = ref<Cart>({ id: null, status: 'CARRINHO', total: 0, items: [] })
const cartLoading = ref(false)
const cartActionLoading = ref(false)
const productActionLoading = ref(false)
const selectedProduct = ref<Product | null>(null)
const selectedSize = ref('M')
const productViewLoading = ref(false)
const productReviewsLoading = ref(false)
const productImageVersion = ref(0)
const checkoutSubmitting = ref(false)
const orders = ref<Order[]>([])
const ordersLoading = ref(false)
const messages = ref<ChatMessage[]>([])
const chatLoading = ref(false)
const chatSending = ref(false)
const chatText = ref('')
const profile = ref<Profile | null>(null)
const profileLoading = ref(false)
const profileSaving = ref(false)
const passwordSaving = ref(false)
const avatarUploading = ref(false)
const avatarFile = ref<File | null>(null)
const avatarPreviewUrl = ref('')
const chatRefreshInterval = ref<ReturnType<typeof setInterval> | null>(null)

const productFormMode = ref<ProductFormMode>('create')
const selectedProductReviews = ref<ProductReview[]>([])
const selectedProductReviewStats = ref({ average: 0, count: 0 })
const reviewSubmitting = ref(false)
const reviewForm = ref({
  rating: 5,
  comment: '',
})
const productImageFile = ref<File | null>(null)
const productImagePreviewUrl = ref('')
const productForm = ref({
  id: null as number | null,
  name: '',
  description: '',
  price: '',
  active: true,
})

const loginNickname = ref('')
const loginPassword = ref('')

const registerNickname = ref('')
const registerEmail = ref('')
const registerPassword = ref('')

const checkoutAddress = ref({
  fullName: '',
  phone: '',
  street: '',
  number: '',
  district: '',
  city: '',
  state: '',
  zip: '',
  complement: '',
})

const profileForm = ref({
  nickname: '',
  email: '',
  location: '',
  about: '',
})

const passwordForm = ref({
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
})

const config = useRuntimeConfig()

const isAuthenticated = computed(() => !!currentUser.value)
const isAdmin = computed(
  () => String(currentUser.value?.role || '').toUpperCase() === 'ADMIN',
)
const protectedPages = [
  'cart',
  'checkout',
  'orders',
  'chat',
  'profile',
  'product-editor',
]

function getProductCategory(product: Product) {
  const text = `${product.name} ${product.description}`.toLowerCase()

  if (text.includes('kit') || text.includes('combo') || text.includes('box')) {
    return 'Kits'
  }

  if (
    product.price >= 80 ||
    text.includes('premium') ||
    text.includes('luxo') ||
    text.includes('especial')
  ) {
    return 'Premium'
  }

  if (
    text.includes('chocolate') ||
    text.includes('bala') ||
    text.includes('caramelo') ||
    text.includes('goma')
  ) {
    return 'Clássicos'
  }

  return 'Autorais'
}

const categoryOptions = computed(() => {
  const categories = Array.from(new Set(products.value.map(getProductCategory)))
  return ['Todas', ...categories]
})

const filteredProducts = computed(() => {
  if (selectedCategory.value === 'Todas') {
    return products.value
  }
  return products.value.filter(
    (product) => getProductCategory(product) === selectedCategory.value,
  )
})

const featuredProducts = computed(() => products.value.slice(0, 4))

const cartCount = computed(() =>
  cart.value.items.reduce((acc, item) => acc + item.qty, 0),
)

function getToken() {
  return localStorage.getItem('token')
}

function clearMessages() {
  errorMessage.value = ''
  successMessage.value = ''
}

function setAuthTab(tab: 'login' | 'register') {
  authTab.value = tab
  clearMessages()
}

function goToAuthLogin() {
  currentPage.value = 'auth'
  setAuthTab('login')
}

function saveSession(data: AuthResponse) {
  localStorage.setItem('token', data.token)
  localStorage.setItem('user', JSON.stringify(data.user))
  currentUser.value = data.user
  currentPage.value = 'products'
}

function logout() {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  currentUser.value = null
  currentPage.value = 'home'
  clearMessages()
  products.value = []
  productsError.value = ''
  cart.value = { id: null, status: 'CARRINHO', total: 0, items: [] }
  successMessage.value = 'Sessão encerrada com sucesso.'
  loadProducts()
}

function goToProtectedPage(
  page: 'cart' | 'checkout' | 'orders' | 'chat' | 'profile',
) {
  if (!isAuthenticated.value) {
    errorMessage.value = 'Faça login para acessar esta área.'
    currentPage.value = 'auth'
    return
  }

  currentPage.value = page
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}

function formatDate(dateValue: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(dateValue))
}

function getAssetUrl(path: string | null | undefined) {
  if (!path) {
    return ''
  }

  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path
  }

  if (path.startsWith('/')) {
    return `${config.public.apiBase}${path}`
  }

  return `${config.public.apiBase}/${path}`
}

function getProductImageSrc(path: string | null | undefined) {
  const baseUrl = getAssetUrl(path)
  if (!baseUrl) {
    return ''
  }
  return `${baseUrl}?v=${productImageVersion.value}`
}

function getUserInitial(nickname: string) {
  const safeNickname = nickname?.trim()
  if (!safeNickname) {
    return '?'
  }
  return safeNickname[0].toUpperCase()
}

function openProductView(product: Product) {
  selectedProduct.value = product
  selectedSize.value = 'M'
  currentPage.value = 'product-view'
  loadProductById(product.id)
  loadProductReviews(product.id)
}

async function loadProductById(productId: number) {
  productViewLoading.value = true

  try {
    const data = await $fetch<Product>(
      `${config.public.apiBase}/products/${productId}`,
    )
    selectedProduct.value = data
    if (data.reviewStats) {
      selectedProductReviewStats.value = data.reviewStats
    }
  } catch (error) {
    errorMessage.value = getApiError(error)
  } finally {
    productViewLoading.value = false
  }
}

function getStarsFromRating(rating: number) {
  const rounded = Math.round(Math.max(0, Math.min(5, rating)))
  return '★'.repeat(rounded) + '☆'.repeat(5 - rounded)
}

function setReviewRating(rating: number) {
  reviewForm.value.rating = rating
}

const myReview = computed(() => {
  if (!currentUser.value) {
    return null
  }

  return (
    selectedProductReviews.value.find(
      (review) => review.user.id === currentUser.value?.id,
    ) || null
  )
})

async function loadProductReviews(productId: number) {
  productReviewsLoading.value = true

  try {
    const data = await $fetch<ProductReviewsResponse>(
      `${config.public.apiBase}/products/${productId}/reviews`,
    )

    selectedProductReviews.value = data.reviews
    selectedProductReviewStats.value = data.reviewStats

    if (selectedProduct.value?.id === productId) {
      selectedProduct.value = {
        ...selectedProduct.value,
        reviewStats: data.reviewStats,
      }
    }

    if (myReview.value) {
      reviewForm.value.rating = myReview.value.rating
      reviewForm.value.comment = myReview.value.comment || ''
    } else {
      reviewForm.value.rating = 5
      reviewForm.value.comment = ''
    }
  } catch (error) {
    errorMessage.value = getApiError(error)
  } finally {
    productReviewsLoading.value = false
  }
}

async function submitProductReview() {
  if (!selectedProduct.value) {
    return
  }

  if (!isAuthenticated.value) {
    errorMessage.value = 'Faça login para avaliar produtos.'
    currentPage.value = 'auth'
    return
  }

  reviewSubmitting.value = true
  clearMessages()

  try {
    await requestWithAuth(`/products/${selectedProduct.value.id}/reviews`, {
      method: 'POST',
      body: {
        rating: reviewForm.value.rating,
        comment: reviewForm.value.comment.trim(),
      },
    })

    successMessage.value = myReview.value
      ? 'Sua avaliação foi atualizada.'
      : 'Avaliação enviada com sucesso.'

    await loadProductReviews(selectedProduct.value.id)
    await loadProductById(selectedProduct.value.id)
    await loadProducts()
  } catch (error) {
    errorMessage.value = getApiError(error)
  } finally {
    reviewSubmitting.value = false
  }
}

function resetProductForm() {
  productFormMode.value = 'create'
  productForm.value = {
    id: null,
    name: '',
    description: '',
    price: '',
    active: true,
  }
  productImageFile.value = null
  if (productImagePreviewUrl.value) {
    URL.revokeObjectURL(productImagePreviewUrl.value)
    productImagePreviewUrl.value = ''
  }
}

function openCreateProduct() {
  if (!isAdmin.value) {
    errorMessage.value = 'Apenas administradores podem gerenciar produtos.'
    currentPage.value = 'products'
    return
  }

  clearMessages()
  resetProductForm()
  currentPage.value = 'product-editor'
}

function openEditProduct(product: Product) {
  if (!isAdmin.value) {
    errorMessage.value = 'Apenas administradores podem editar produtos.'
    currentPage.value = 'products'
    return
  }

  clearMessages()
  selectedProduct.value = product
  productFormMode.value = 'edit'
  productForm.value = {
    id: product.id,
    name: product.name,
    description: product.description,
    price: String(product.price),
    active: product.active ?? true,
  }
  productImageFile.value = null
  if (productImagePreviewUrl.value) {
    URL.revokeObjectURL(productImagePreviewUrl.value)
    productImagePreviewUrl.value = ''
  }
  currentPage.value = 'product-editor'
}

function onProductImageChange(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0] || null
  productImageFile.value = file

  if (productImagePreviewUrl.value) {
    URL.revokeObjectURL(productImagePreviewUrl.value)
    productImagePreviewUrl.value = ''
  }

  if (file) {
    productImagePreviewUrl.value = URL.createObjectURL(file)
  }
}

async function submitProductForm() {
  if (!isAdmin.value) {
    errorMessage.value = 'Apenas administradores podem salvar produtos.'
    currentPage.value = 'products'
    return
  }

  clearMessages()
  productActionLoading.value = true

  try {
    const normalizedName = productForm.value.name.trim()
    const normalizedDescription = productForm.value.description.trim()
    const normalizedPrice = productForm.value.price.trim()
    const normalizedActive = Boolean(productForm.value.active)
    const hasNewImage = Boolean(productImageFile.value)

    const changedFields: Record<string, string | number | boolean> = {}
    const editingProduct =
      productFormMode.value === 'edit' ? selectedProduct.value : null

    if (productFormMode.value === 'create' || !editingProduct) {
      changedFields.name = normalizedName
      changedFields.description = normalizedDescription
      changedFields.price = normalizedPrice
      changedFields.active = normalizedActive
    } else {
      if (normalizedName !== editingProduct.name) {
        changedFields.name = normalizedName
      }

      if (normalizedDescription !== editingProduct.description) {
        changedFields.description = normalizedDescription
      }

      if (Number(normalizedPrice) !== editingProduct.price) {
        changedFields.price = normalizedPrice
      }

      if (normalizedActive !== Boolean(editingProduct.active ?? true)) {
        changedFields.active = normalizedActive
      }
    }

    let savedProduct: Product

    if (productFormMode.value === 'create') {
      if (!hasNewImage || !productImageFile.value) {
        errorMessage.value = 'Selecione uma imagem para criar o produto.'
        return
      }

      const formData = new FormData()
      Object.entries(changedFields).forEach(([key, value]) => {
        formData.append(key, String(value))
      })
      formData.append('image', productImageFile.value)

      savedProduct = await requestWithAuth<Product>('/products', {
        method: 'POST',
        body: formData,
      })
      successMessage.value = 'Produto criado com sucesso.'
    } else {
      if (!productForm.value.id) {
        errorMessage.value = 'Produto inválido para edição.'
        return
      }

      if (!hasNewImage && Object.keys(changedFields).length === 0) {
        errorMessage.value = 'Nenhuma alteração detectada para salvar.'
        return
      }

      if (hasNewImage && productImageFile.value) {
        const formData = new FormData()
        Object.entries(changedFields).forEach(([key, value]) => {
          formData.append(key, String(value))
        })
        formData.append('image', productImageFile.value)

        savedProduct = await requestWithAuth<Product>(
          `/products/${productForm.value.id}`,
          {
            method: 'PATCH',
            body: formData,
          },
        )
      } else {
        savedProduct = await requestWithAuth<Product>(
          `/products/${productForm.value.id}`,
          {
            method: 'PATCH',
            body: changedFields,
          },
        )
      }

      successMessage.value = 'Produto atualizado com sucesso.'
    }

    if (savedProduct) {
      const currentIndex = products.value.findIndex(
        (product) => product.id === savedProduct.id,
      )

      if (currentIndex >= 0) {
        const nextProducts = [...products.value]
        nextProducts[currentIndex] = savedProduct
        products.value = nextProducts
      } else {
        products.value = [savedProduct, ...products.value]
      }

      if (selectedProduct.value?.id === savedProduct.id) {
        selectedProduct.value = savedProduct
      }

      productImageVersion.value += 1
    }

    await loadProducts()
    currentPage.value = 'products'
    resetProductForm()
  } catch (error) {
    errorMessage.value = getApiError(error)
  } finally {
    productActionLoading.value = false
  }
}

function startChatAutoRefresh() {
  if (chatRefreshInterval.value) {
    return
  }

  chatRefreshInterval.value = setInterval(() => {
    if (
      isAuthenticated.value &&
      currentPage.value === 'chat' &&
      !chatSending.value
    ) {
      loadMessages()
    }
  }, 5000)
}

function stopChatAutoRefresh() {
  if (!chatRefreshInterval.value) {
    return
  }

  clearInterval(chatRefreshInterval.value)
  chatRefreshInterval.value = null
}

async function loadProducts() {
  productsLoading.value = true
  productsError.value = ''

  try {
    const data = await $fetch<Product[]>(`${config.public.apiBase}/products`)
    products.value = data

    const validCategories = ['Todas', ...new Set(data.map(getProductCategory))]
    if (!validCategories.includes(selectedCategory.value)) {
      selectedCategory.value = 'Todas'
    }
  } catch (error) {
    productsError.value = getApiError(error)
  } finally {
    productsLoading.value = false
  }
}

async function requestWithAuth<T>(endpoint: string, options: any = {}) {
  const token = getToken()

  if (!token) {
    throw new Error('Sessão expirada. Faça login novamente.')
  }

  return $fetch<T>(`${config.public.apiBase}${endpoint}`, {
    ...options,
    headers: {
      ...(options.headers || {}),
      Authorization: `Bearer ${token}`,
    },
  })
}

async function loadCart() {
  cartLoading.value = true

  try {
    const data = await requestWithAuth<Cart>('/cart')
    cart.value = data
  } catch (error) {
    productsError.value = getApiError(error)
  } finally {
    cartLoading.value = false
  }
}

async function loadOrders() {
  ordersLoading.value = true

  try {
    const data = await requestWithAuth<Order[]>('/checkout/orders')
    orders.value = data
  } catch (error) {
    productsError.value = getApiError(error)
  } finally {
    ordersLoading.value = false
  }
}

async function loadMessages() {
  chatLoading.value = true

  try {
    const data = await requestWithAuth<ChatMessage[]>('/chat/messages?limit=50')
    messages.value = data
  } catch (error) {
    errorMessage.value = getApiError(error)
  } finally {
    chatLoading.value = false
  }
}

async function sendMessage() {
  if (!chatText.value.trim()) {
    return
  }

  chatSending.value = true
  clearMessages()

  try {
    await requestWithAuth('/chat/messages', {
      method: 'POST',
      body: {
        text: chatText.value.trim(),
      },
    })

    chatText.value = ''
    await loadMessages()
  } catch (error) {
    errorMessage.value = getApiError(error)
  } finally {
    chatSending.value = false
  }
}

async function loadProfile() {
  profileLoading.value = true

  try {
    const data = await requestWithAuth<Profile>('/profile')
    profile.value = data
    profileForm.value = {
      nickname: data.nickname,
      email: data.email,
      location: data.location || '',
      about: data.about || '',
    }
  } catch (error) {
    errorMessage.value = getApiError(error)
  } finally {
    profileLoading.value = false
  }
}

async function saveProfile() {
  profileSaving.value = true
  clearMessages()

  try {
    const data = await requestWithAuth<Profile>('/profile', {
      method: 'PATCH',
      body: {
        nickname: profileForm.value.nickname.trim(),
        email: profileForm.value.email.trim(),
        location: profileForm.value.location.trim(),
        about: profileForm.value.about.trim(),
      },
    })

    profile.value = data
    if (currentUser.value) {
      currentUser.value.nickname = data.nickname
      currentUser.value.email = data.email
      localStorage.setItem('user', JSON.stringify(currentUser.value))
    }
    successMessage.value = 'Perfil atualizado com sucesso.'
  } catch (error) {
    errorMessage.value = getApiError(error)
  } finally {
    profileSaving.value = false
  }
}

async function changePassword() {
  passwordSaving.value = true
  clearMessages()

  try {
    await requestWithAuth('/profile/change-password', {
      method: 'POST',
      body: {
        currentPassword: passwordForm.value.currentPassword,
        newPassword: passwordForm.value.newPassword,
        confirmPassword: passwordForm.value.confirmPassword,
      },
    })

    passwordForm.value = {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    }
    successMessage.value = 'Senha alterada com sucesso.'
  } catch (error) {
    errorMessage.value = getApiError(error)
  } finally {
    passwordSaving.value = false
  }
}

function onAvatarFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0] || null
  avatarFile.value = file

  if (avatarPreviewUrl.value) {
    URL.revokeObjectURL(avatarPreviewUrl.value)
    avatarPreviewUrl.value = ''
  }

  if (file) {
    avatarPreviewUrl.value = URL.createObjectURL(file)
  }
}

async function uploadAvatar() {
  if (!avatarFile.value) {
    errorMessage.value = 'Selecione uma imagem para enviar.'
    return
  }

  avatarUploading.value = true
  clearMessages()

  try {
    const formData = new FormData()
    formData.append('avatar', avatarFile.value)

    const data = await requestWithAuth<Profile>('/profile/upload-avatar', {
      method: 'POST',
      body: formData,
    })

    profile.value = data
    if (currentUser.value) {
      currentUser.value.avatarPath = data.avatarPath
      localStorage.setItem('user', JSON.stringify(currentUser.value))
    }

    avatarFile.value = null
    if (avatarPreviewUrl.value) {
      URL.revokeObjectURL(avatarPreviewUrl.value)
      avatarPreviewUrl.value = ''
    }
    successMessage.value = 'Avatar atualizado com sucesso.'
    await loadMessages()
  } catch (error) {
    errorMessage.value = getApiError(error)
  } finally {
    avatarUploading.value = false
  }
}

async function addToCart(productId: number) {
  if (!isAuthenticated.value) {
    errorMessage.value = 'Faça login para adicionar produtos ao carrinho.'
    currentPage.value = 'auth'
    return
  }

  cartActionLoading.value = true
  clearMessages()

  try {
    const data = await requestWithAuth<Cart>('/cart/items', {
      method: 'POST',
      body: {
        productId,
        qty: 1,
      },
    })

    cart.value = data
    successMessage.value = 'Produto adicionado ao carrinho.'
  } catch (error) {
    errorMessage.value = getApiError(error)
  } finally {
    cartActionLoading.value = false
  }
}

async function updateCartItemQty(itemId: number, qty: number) {
  cartActionLoading.value = true
  clearMessages()

  try {
    const data = await requestWithAuth<Cart>(`/cart/items/${itemId}`, {
      method: 'PATCH',
      body: {
        qty,
      },
    })

    cart.value = data
  } catch (error) {
    errorMessage.value = getApiError(error)
  } finally {
    cartActionLoading.value = false
  }
}

async function removeCartItem(itemId: number) {
  cartActionLoading.value = true
  clearMessages()

  try {
    const data = await requestWithAuth<Cart>(`/cart/items/${itemId}`, {
      method: 'DELETE',
    })

    cart.value = data
  } catch (error) {
    errorMessage.value = getApiError(error)
  } finally {
    cartActionLoading.value = false
  }
}

async function handleCheckout() {
  clearMessages()
  checkoutSubmitting.value = true

  try {
    await requestWithAuth('/checkout/finalize', {
      method: 'POST',
      body: {
        address: {
          fullName: checkoutAddress.value.fullName.trim(),
          phone: checkoutAddress.value.phone.trim(),
          street: checkoutAddress.value.street.trim(),
          number: checkoutAddress.value.number.trim(),
          district: checkoutAddress.value.district.trim(),
          city: checkoutAddress.value.city.trim(),
          state: checkoutAddress.value.state.trim().toUpperCase().slice(0, 2),
          zip: checkoutAddress.value.zip.trim(),
          complement: checkoutAddress.value.complement.trim() || undefined,
        },
      },
    })

    successMessage.value = 'Pedido finalizado com sucesso!'
    checkoutAddress.value = {
      fullName: '',
      phone: '',
      street: '',
      number: '',
      district: '',
      city: '',
      state: '',
      zip: '',
      complement: '',
    }

    await loadCart()
    await loadProducts()
    await loadOrders()
    currentPage.value = 'products'
  } catch (error) {
    errorMessage.value = getApiError(error)
  } finally {
    checkoutSubmitting.value = false
  }
}

function getApiError(error: unknown) {
  if (typeof error === 'object' && error !== null) {
    const maybeError = error as {
      data?: { error?: string }
      message?: string
    }

    if (maybeError.data?.error) {
      return maybeError.data.error
    }

    if (maybeError.message) {
      return maybeError.message
    }
  }

  return 'Falha ao conectar com o servidor.'
}

async function handleLogin() {
  clearMessages()
  isSubmitting.value = true

  try {
    const data = await $fetch<AuthResponse>(
      `${config.public.apiBase}/auth/login`,
      {
        method: 'POST',
        body: {
          nickname: loginNickname.value.trim(),
          password: loginPassword.value,
        },
      },
    )

    saveSession(data)
    successMessage.value = `Bem-vindo, ${data.user.nickname}!`
    loginPassword.value = ''
    await loadProducts()
    await loadCart()
    await loadOrders()
    await loadMessages()
    await loadProfile()
  } catch (error) {
    errorMessage.value = getApiError(error)
  } finally {
    isSubmitting.value = false
  }
}

async function handleRegister() {
  clearMessages()
  isSubmitting.value = true

  try {
    const body: { nickname: string; password: string; email?: string } = {
      nickname: registerNickname.value.trim(),
      password: registerPassword.value,
    }

    if (registerEmail.value.trim()) {
      body.email = registerEmail.value.trim()
    }

    const data = await $fetch<AuthResponse>(
      `${config.public.apiBase}/auth/register`,
      {
        method: 'POST',
        body,
      },
    )

    saveSession(data)
    successMessage.value = 'Conta criada e sessão iniciada com sucesso!'
    registerPassword.value = ''
    await loadProducts()
    await loadCart()
    await loadOrders()
    await loadMessages()
    await loadProfile()
  } catch (error) {
    errorMessage.value = getApiError(error)
  } finally {
    isSubmitting.value = false
  }
}

onMounted(() => {
  loadProducts()

  const savedUser = localStorage.getItem('user')

  if (!savedUser) {
    currentPage.value = 'home'
    return
  }

  try {
    currentUser.value = JSON.parse(savedUser) as AuthUser
    successMessage.value = `Sessão ativa para ${currentUser.value.nickname}.`
    currentPage.value = 'home'
    loadCart()
    loadOrders()
    loadMessages()
    loadProfile()
  } catch {
    localStorage.removeItem('user')
    localStorage.removeItem('token')
  }
})

watch([currentPage, isAuthenticated], ([page, authenticated]) => {
  if (authenticated && page === 'chat') {
    startChatAutoRefresh()
    return
  }

  stopChatAutoRefresh()
})

watch(currentPage, (page) => {
  if (!isAuthenticated.value && protectedPages.includes(page)) {
    errorMessage.value = 'Faça login para acessar esta área.'
    currentPage.value = 'auth'
  }
})

watch([currentPage, isAdmin], ([page, admin]) => {
  if (page === 'product-editor' && !admin) {
    currentPage.value = 'products'
    errorMessage.value = 'Acesso ao gerenciador disponível apenas para ADMIN.'
  }
})

onBeforeUnmount(() => {
  stopChatAutoRefresh()
  if (avatarPreviewUrl.value) {
    URL.revokeObjectURL(avatarPreviewUrl.value)
  }
  if (productImagePreviewUrl.value) {
    URL.revokeObjectURL(productImagePreviewUrl.value)
  }
})
</script>

<template>
  <NuxtRouteAnnouncer />
  <div class="page-root">
    <header class="site-header">
      <div class="container header-row">
        <div class="header-left">
          <h1 class="logo">
            <span class="logo-mark"><i class="bi bi-capsule-pill" /></span>
            <span>PillsParadise</span>
          </h1>

          <nav class="header-links">
            <button
              class="header-link-btn"
              :class="{ active: currentPage === 'home' }"
              @click="currentPage = 'home'"
            >
              Início
            </button>
            <button
              class="header-link-btn"
              :class="{ active: currentPage === 'products' }"
              @click="currentPage = 'products'"
            >
              Produtos <i class="bi bi-chevron-down" />
            </button>
            <button
              v-if="isAuthenticated"
              class="header-link-btn"
              :class="{ active: currentPage === 'cart' }"
              @click="goToProtectedPage('cart')"
            >
              Carrinho
              <span v-if="cartCount > 0" class="header-badge">{{
                cartCount
              }}</span>
            </button>
            <button
              v-if="isAuthenticated"
              class="header-link-btn"
              :class="{ active: currentPage === 'checkout' }"
              :disabled="cart.items.length === 0"
              @click="goToProtectedPage('checkout')"
            >
              Checkout
            </button>
            <button
              v-if="isAuthenticated"
              class="header-link-btn"
              :class="{ active: currentPage === 'orders' }"
              @click="goToProtectedPage('orders')"
            >
              Pedidos
            </button>
            <button
              v-if="isAuthenticated"
              class="header-link-btn"
              :class="{ active: currentPage === 'chat' }"
              @click="goToProtectedPage('chat')"
            >
              Chat
            </button>
            <button
              v-if="isAuthenticated"
              class="header-link-btn"
              :class="{ active: currentPage === 'profile' }"
              @click="goToProtectedPage('profile')"
            >
              Perfil
            </button>
            <button
              v-if="isAdmin"
              class="header-link-btn"
              :class="{ active: currentPage === 'product-editor' }"
              @click="openCreateProduct"
            >
              Gerenciar produto
            </button>
            <button
              v-if="!isAuthenticated"
              class="header-link-btn"
              @click="goToAuthLogin"
            >
              Entrar <i class="bi bi-chevron-down" />
            </button>
          </nav>
        </div>

        <div class="header-right">
          <label class="header-search" for="header-search-input">
            <i class="bi bi-search" />
            <input
              id="header-search-input"
              type="text"
              placeholder="Pesquisar produtos ou perguntar à IA"
            />
          </label>

          <button class="header-icon-btn" disabled>
            <i class="bi bi-globe2" /> PT
          </button>

          <button v-if="isAuthenticated" class="ghost-btn" @click="logout">
            <i class="bi bi-box-arrow-right" /> Sair
          </button>
        </div>
      </div>
    </header>

    <main v-if="currentPage === 'home'" class="container home-shell">
      <section class="home-hero">
        <span class="auth-kicker">PillsParadise</span>
        <h2>Doces totalmente anônimos com experiência premium de vitrine.</h2>
        <p>
          Uma home de loja grande, com curadoria dos principais produtos e foco
          em compra discreta, rápida e segura.
        </p>
        <div class="home-hero-actions">
          <button class="primary-btn" @click="currentPage = 'products'">
            Ver produtos
          </button>
          <button
            v-if="!isAuthenticated"
            class="ghost-btn"
            @click="goToAuthLogin"
          >
            Entrar
          </button>
        </div>
      </section>

      <section class="home-featured">
        <div class="home-featured-head">
          <h3>Principais produtos</h3>
          <button class="ghost-btn" @click="currentPage = 'products'">
            Ver catálogo completo
          </button>
        </div>

        <div v-if="productsLoading" class="products-state">
          <i class="bi bi-hourglass-split" /> Carregando destaques...
        </div>

        <div v-else-if="featuredProducts.length === 0" class="products-state">
          <i class="bi bi-capsule" /> Sem produtos em destaque no momento.
        </div>

        <section v-else class="home-featured-grid">
          <article
            v-for="product in featuredProducts"
            :key="product.id"
            class="home-featured-card"
          >
            <img
              :src="getProductImageSrc(product.imagePath)"
              :alt="product.name"
            />
            <div>
              <h4>{{ product.name }}</h4>
              <p>{{ getProductCategory(product) }}</p>
              <strong>{{ formatCurrency(product.price) }}</strong>
            </div>
            <button class="ghost-btn" @click="openProductView(product)">
              Ver produto
            </button>
          </article>
        </section>
      </section>
    </main>

    <main v-else-if="currentPage === 'auth'" class="container auth-shell">
      <section class="auth-side">
        <span class="auth-kicker">Anonymous Candy Store</span>
        <h2>Crie seu acesso e compre com privacidade total.</h2>
        <p>
          Login e cadastro separados da home para manter a vitrine limpa e foco
          total em conversão.
        </p>

        <div class="auth-points">
          <span
            ><i class="bi bi-shield-lock" /> Privacidade em primeiro lugar</span
          >
          <span><i class="bi bi-lightning-charge" /> Experiência rápida</span>
          <span><i class="bi bi-palette" /> Design premium</span>
        </div>
      </section>

      <section class="auth-card">
        <div class="auth-tabs">
          <button
            class="tab-btn"
            :class="{ active: authTab === 'login' }"
            @click="setAuthTab('login')"
          >
            Entrar
          </button>
          <button
            class="tab-btn"
            :class="{ active: authTab === 'register' }"
            @click="setAuthTab('register')"
          >
            Cadastrar
          </button>
        </div>

        <div v-if="errorMessage" class="auth-alert auth-alert-error">
          {{ errorMessage }}
        </div>
        <div v-if="successMessage" class="auth-alert auth-alert-success">
          {{ successMessage }}
        </div>

        <form
          v-if="authTab === 'login'"
          class="auth-form"
          @submit.prevent="handleLogin"
        >
          <h3>Entrar</h3>
          <p>Acesse seu espaço discreto.</p>

          <label for="login-nickname">Nickname</label>
          <input
            id="login-nickname"
            v-model="loginNickname"
            type="text"
            placeholder="seu_nick"
            minlength="3"
            maxlength="30"
            required
          />

          <label for="login-password">Senha</label>
          <input
            id="login-password"
            v-model="loginPassword"
            type="password"
            placeholder="••••••••"
            minlength="6"
            required
          />

          <button class="primary-btn" type="submit" :disabled="isSubmitting">
            {{ isSubmitting ? 'Entrando...' : 'Entrar' }}
          </button>
        </form>

        <form v-else class="auth-form" @submit.prevent="handleRegister">
          <h3>Cadastrar</h3>
          <p>Crie sua identidade anônima.</p>

          <label for="register-nickname">Nickname</label>
          <input
            id="register-nickname"
            v-model="registerNickname"
            type="text"
            placeholder="novo_nick"
            minlength="3"
            maxlength="30"
            required
          />

          <label for="register-email">Email (opcional)</label>
          <input
            id="register-email"
            v-model="registerEmail"
            type="email"
            placeholder="email@opcional.com"
          />

          <label for="register-password">Senha</label>
          <input
            id="register-password"
            v-model="registerPassword"
            type="password"
            placeholder="••••••••"
            minlength="6"
            required
          />

          <button class="primary-btn" type="submit" :disabled="isSubmitting">
            {{ isSubmitting ? 'Criando conta...' : 'Criar conta' }}
          </button>
        </form>
      </section>
    </main>

    <main
      v-else-if="currentPage === 'products'"
      class="container products-shell"
    >
      <section class="products-hero">
        <span class="auth-kicker">Catálogo em tempo real</span>
        <h2>
          Produtos disponíveis
          <span v-if="currentUser">para {{ currentUser.nickname }}</span>
        </h2>
        <p>
          Visualize os doces em formato de pílula com estética minimal
          futurista.
        </p>
        <button class="ghost-btn hero-btn" @click="loadProducts">
          <i class="bi bi-arrow-clockwise" /> Atualizar
        </button>
        <button
          v-if="isAdmin"
          class="primary-btn hero-btn"
          @click="openCreateProduct"
        >
          <i class="bi bi-plus-lg" /> Novo produto
        </button>
      </section>

      <section class="products-filter-row">
        <label class="products-category-filter" for="products-category-select">
          Categoria
          <select id="products-category-select" v-model="selectedCategory">
            <option
              v-for="category in categoryOptions"
              :key="category"
              :value="category"
            >
              {{ category }}
            </option>
          </select>
        </label>
      </section>

      <section class="category-strip">
        <button
          v-for="category in categoryOptions"
          :key="category"
          class="category-chip"
          :class="{ active: selectedCategory === category }"
          @click="selectedCategory = category"
        >
          {{ category }}
        </button>
      </section>

      <div v-if="productsError" class="auth-alert auth-alert-error">
        Erro ao carregar produtos: {{ productsError }}
      </div>

      <div v-if="productsLoading" class="products-state">
        <i class="bi bi-hourglass-split" /> Carregando produtos...
      </div>

      <div v-else-if="filteredProducts.length === 0" class="products-state">
        <i class="bi bi-capsule" /> Nenhum produto disponível no momento.
      </div>

      <section v-else class="products-grid">
        <article
          v-for="product in filteredProducts"
          :key="product.id"
          class="product-card"
        >
          <img
            class="product-image"
            :src="getProductImageSrc(product.imagePath)"
            :alt="product.name"
          />
          <div class="product-body">
            <h3>{{ product.name }}</h3>
            <p>{{ product.description || 'Sem descrição disponível.' }}</p>
            <div class="product-card-rating">
              <span>{{
                getStarsFromRating(product.reviewStats?.average || 0)
              }}</span>
              <small>
                {{ (product.reviewStats?.average || 0).toFixed(1) }}
                · {{ product.reviewStats?.count || 0 }} avaliações
              </small>
            </div>
            <div class="product-footer">
              <strong>{{ formatCurrency(product.price) }}</strong>
              <div class="product-footer-actions">
                <button class="ghost-btn" @click="openProductView(product)">
                  Ver produto
                </button>
                <button
                  v-if="isAdmin"
                  class="ghost-btn"
                  @click="openEditProduct(product)"
                >
                  Editar
                </button>
                <button
                  class="primary-btn"
                  :disabled="cartActionLoading"
                  @click="addToCart(product.id)"
                >
                  {{ cartActionLoading ? 'Adicionando...' : 'Adicionar' }}
                </button>
              </div>
            </div>
          </div>
        </article>
      </section>
    </main>

    <main
      v-else-if="currentPage === 'product-view' && selectedProduct"
      class="container products-shell"
    >
      <section class="product-view-shell">
        <div class="product-gallery-grid">
          <article class="gallery-card">
            <img
              :src="getProductImageSrc(selectedProduct.imagePath)"
              :alt="selectedProduct.name"
            />
          </article>
          <article class="gallery-card">
            <img
              :src="getProductImageSrc(selectedProduct.imagePath)"
              :alt="selectedProduct.name"
            />
          </article>
          <article class="gallery-card">
            <img
              :src="getProductImageSrc(selectedProduct.imagePath)"
              :alt="selectedProduct.name"
            />
          </article>
          <article class="gallery-card">
            <img
              :src="getProductImageSrc(selectedProduct.imagePath)"
              :alt="selectedProduct.name"
            />
          </article>
        </div>

        <aside class="product-view-info">
          <h2>{{ selectedProduct.name }}</h2>
          <p class="product-view-subtitle">Casual</p>

          <div class="product-rating-row">
            <span>{{
              getStarsFromRating(selectedProductReviewStats.average)
            }}</span>
            <small>
              {{ selectedProductReviewStats.average.toFixed(1) }} ·
              {{ selectedProductReviewStats.count }} avaliações
            </small>
          </div>

          <div class="product-price-box">
            <strong>{{ formatCurrency(selectedProduct.price) }}</strong>
            <small>
              ou 7x de
              {{ formatCurrency(selectedProduct.price / 7) }} sem juros
            </small>
          </div>

          <p class="product-view-description">
            {{ selectedProduct.description || 'Sem descrição disponível.' }}
          </p>

          <div class="product-size-box">
            <strong>Tamanho e numeração</strong>
            <div class="product-size-grid">
              <button
                v-for="size in ['S', 'M', 'L']"
                :key="size"
                class="size-btn"
                :class="{ active: selectedSize === size }"
                @click="selectedSize = size"
              >
                {{ size }}
              </button>
            </div>
          </div>

          <div class="product-view-actions">
            <button
              class="primary-btn"
              :disabled="cartActionLoading"
              @click="addToCart(selectedProduct.id)"
            >
              {{
                cartActionLoading ? 'Adicionando...' : 'Adicionar ao carrinho'
              }}
            </button>
            <button
              v-if="isAdmin"
              class="ghost-btn"
              @click="openEditProduct(selectedProduct)"
            >
              Editar parâmetros
            </button>
            <button class="ghost-btn" @click="currentPage = 'products'">
              Voltar para produtos
            </button>
          </div>

          <div v-if="productViewLoading" class="products-state">
            <i class="bi bi-hourglass-split" /> Atualizando dados do produto...
          </div>

          <section class="product-review-section">
            <div class="product-review-head">
              <h3>Avaliações dos clientes</h3>
              <small>
                Média {{ selectedProductReviewStats.average.toFixed(1) }} de 5
              </small>
            </div>

            <form
              v-if="isAuthenticated"
              class="product-review-form"
              @submit.prevent="submitProductReview"
            >
              <label>Sua nota</label>
              <div class="rating-input-row">
                <button
                  v-for="star in [1, 2, 3, 4, 5]"
                  :key="star"
                  type="button"
                  class="star-btn"
                  :class="{ active: star <= reviewForm.rating }"
                  @click="setReviewRating(star)"
                >
                  ★
                </button>
              </div>

              <label for="review-comment">Comentário (opcional)</label>
              <textarea
                id="review-comment"
                v-model="reviewForm.comment"
                rows="3"
                maxlength="500"
                placeholder="Conte como foi sua experiência com este produto"
              />

              <button
                class="primary-btn"
                type="submit"
                :disabled="reviewSubmitting"
              >
                {{
                  reviewSubmitting
                    ? 'Salvando avaliação...'
                    : myReview
                      ? 'Atualizar avaliação'
                      : 'Enviar avaliação'
                }}
              </button>
            </form>

            <p v-else class="products-state review-login-hint">
              Faça login para deixar sua avaliação.
            </p>

            <div v-if="productReviewsLoading" class="products-state">
              <i class="bi bi-hourglass-split" /> Carregando avaliações...
            </div>

            <div
              v-else-if="selectedProductReviews.length === 0"
              class="products-state"
            >
              Ainda não há feedback para este produto.
            </div>

            <div v-else class="product-review-list">
              <article
                v-for="review in selectedProductReviews"
                :key="review.id"
                class="product-review-item"
              >
                <header>
                  <strong>{{ review.user.nickname }}</strong>
                  <span>{{ getStarsFromRating(review.rating) }}</span>
                </header>
                <small>{{ formatDate(review.createdAt) }}</small>
                <p>{{ review.comment || 'Sem comentário adicional.' }}</p>
              </article>
            </div>
          </section>
        </aside>
      </section>
    </main>

    <main
      v-else-if="currentPage === 'product-editor'"
      class="container products-shell"
    >
      <section class="products-hero">
        <span class="auth-kicker">Admin de produto</span>
        <h2>
          {{
            productFormMode === 'create'
              ? 'Criar novo produto'
              : `Editar produto #${productForm.id}`
          }}
        </h2>
        <p>
          Defina e atualize parâmetros: nome, descrição, preço, status e imagem.
        </p>
      </section>

      <div v-if="errorMessage" class="auth-alert auth-alert-error">
        {{ errorMessage }}
      </div>
      <div v-if="successMessage" class="auth-alert auth-alert-success">
        {{ successMessage }}
      </div>

      <form class="checkout-form" @submit.prevent="submitProductForm">
        <div class="checkout-grid">
          <label>
            Nome
            <input
              v-model="productForm.name"
              type="text"
              minlength="2"
              required
            />
          </label>
          <label>
            Preço
            <input
              v-model="productForm.price"
              type="number"
              step="0.01"
              min="0.01"
              required
            />
          </label>
          <label class="full-row">
            Descrição
            <input
              v-model="productForm.description"
              type="text"
              minlength="3"
              required
            />
          </label>
          <label>
            Status
            <select v-model="productForm.active" class="profile-select">
              <option :value="true">Ativo</option>
              <option :value="false">Inativo</option>
            </select>
          </label>
          <label>
            Imagem do produto
            <input
              type="file"
              accept="image/*"
              @change="onProductImageChange"
            />
          </label>
        </div>

        <div
          v-if="
            productImagePreviewUrl ||
            (productFormMode === 'edit' && selectedProduct?.imagePath)
          "
          class="product-form-preview"
        >
          <img
            :src="
              productImagePreviewUrl ||
              getProductImageSrc(selectedProduct?.imagePath || '')
            "
            alt="Pré-visualização"
          />
        </div>

        <div class="checkout-actions">
          <button
            type="button"
            class="ghost-btn"
            @click="currentPage = 'products'"
          >
            Cancelar
          </button>
          <button
            class="primary-btn"
            type="submit"
            :disabled="productActionLoading"
          >
            {{
              productActionLoading
                ? 'Salvando...'
                : productFormMode === 'create'
                  ? 'Criar produto'
                  : 'Salvar alterações'
            }}
          </button>
        </div>
      </form>

      <section class="checkout-form product-admin-list">
        <h3>Produtos existentes</h3>
        <p>Escolha um produto para editar parâmetros existentes.</p>
        <div class="product-admin-grid">
          <article
            v-for="product in products"
            :key="product.id"
            class="product-admin-item"
          >
            <img
              :src="getProductImageSrc(product.imagePath)"
              :alt="product.name"
            />
            <div>
              <strong>{{ product.name }}</strong>
              <p>{{ formatCurrency(product.price) }}</p>
            </div>
            <button class="ghost-btn" @click="openEditProduct(product)">
              Editar produto
            </button>
          </article>
        </div>
      </section>
    </main>

    <main v-else-if="currentPage === 'cart'" class="container products-shell">
      <section class="products-hero">
        <span class="auth-kicker">Meu carrinho</span>
        <h2>Itens selecionados</h2>
        <p>Revise produtos, ajuste quantidades e acompanhe o total.</p>
      </section>

      <div v-if="cartLoading" class="products-state">
        <i class="bi bi-hourglass-split" /> Carregando carrinho...
      </div>

      <div v-else-if="cart.items.length === 0" class="products-state">
        <i class="bi bi-bag-x" /> Seu carrinho está vazio.
      </div>

      <section v-else class="cart-list">
        <article v-for="item in cart.items" :key="item.id" class="cart-item">
          <img
            class="cart-item-image"
            :src="`${config.public.apiBase}${item.product.imagePath}`"
            :alt="item.product.name"
          />

          <div class="cart-item-info">
            <h3>{{ item.product.name }}</h3>
            <p>{{ item.product.description || 'Sem descrição disponível.' }}</p>
            <strong>{{ formatCurrency(item.unitPrice) }}</strong>
          </div>

          <div class="cart-item-actions">
            <div class="qty-controls">
              <button
                class="header-icon-btn"
                :disabled="cartActionLoading || item.qty <= 1"
                @click="updateCartItemQty(item.id, item.qty - 1)"
              >
                <i class="bi bi-dash" />
              </button>
              <span>{{ item.qty }}</span>
              <button
                class="header-icon-btn"
                :disabled="cartActionLoading"
                @click="updateCartItemQty(item.id, item.qty + 1)"
              >
                <i class="bi bi-plus" />
              </button>
            </div>

            <button
              class="ghost-btn"
              :disabled="cartActionLoading"
              @click="removeCartItem(item.id)"
            >
              <i class="bi bi-trash" /> Remover
            </button>
          </div>
        </article>

        <div class="cart-summary-box">
          <span>Total</span>
          <strong>{{ formatCurrency(cart.total) }}</strong>
          <button class="primary-btn" @click="currentPage = 'checkout'">
            Ir para checkout
          </button>
        </div>
      </section>
    </main>

    <main
      v-else-if="currentPage === 'checkout'"
      class="container products-shell"
    >
      <section class="products-hero">
        <span class="auth-kicker">Finalização</span>
        <h2>Dados para entrega</h2>
        <p>Preencha o endereço para concluir o pedido.</p>
      </section>

      <form class="checkout-form" @submit.prevent="handleCheckout">
        <div class="checkout-grid">
          <label>
            Nome completo
            <input v-model="checkoutAddress.fullName" type="text" required />
          </label>
          <label>
            Telefone
            <input v-model="checkoutAddress.phone" type="text" required />
          </label>
          <label>
            Rua
            <input v-model="checkoutAddress.street" type="text" required />
          </label>
          <label>
            Número
            <input v-model="checkoutAddress.number" type="text" required />
          </label>
          <label>
            Bairro
            <input v-model="checkoutAddress.district" type="text" required />
          </label>
          <label>
            Cidade
            <input v-model="checkoutAddress.city" type="text" required />
          </label>
          <label>
            UF
            <input
              v-model="checkoutAddress.state"
              type="text"
              maxlength="2"
              required
            />
          </label>
          <label>
            CEP
            <input v-model="checkoutAddress.zip" type="text" required />
          </label>
          <label class="full-row">
            Complemento (opcional)
            <input v-model="checkoutAddress.complement" type="text" />
          </label>
        </div>

        <div class="checkout-actions">
          <button type="button" class="ghost-btn" @click="currentPage = 'cart'">
            Voltar ao carrinho
          </button>
          <button
            class="primary-btn"
            type="submit"
            :disabled="checkoutSubmitting"
          >
            {{ checkoutSubmitting ? 'Finalizando...' : 'Confirmar pedido' }}
          </button>
        </div>
      </form>
    </main>

    <main v-else-if="currentPage === 'orders'" class="container products-shell">
      <section class="products-hero">
        <span class="auth-kicker">Histórico</span>
        <h2>Meus pedidos</h2>
        <p>Acompanhe seus pedidos finalizados e detalhes de entrega.</p>
      </section>

      <div v-if="ordersLoading" class="products-state">
        <i class="bi bi-hourglass-split" /> Carregando pedidos...
      </div>

      <div v-else-if="orders.length === 0" class="products-state">
        <i class="bi bi-receipt" /> Você ainda não tem pedidos finalizados.
      </div>

      <section v-else class="orders-list">
        <article v-for="order in orders" :key="order.id" class="order-card">
          <header class="order-header">
            <div>
              <strong>Pedido #{{ order.id }}</strong>
              <p>{{ formatDate(order.createdAt) }}</p>
            </div>
            <div class="order-meta">
              <span class="order-status">{{ order.status }}</span>
              <strong>{{ formatCurrency(order.total) }}</strong>
            </div>
          </header>

          <div class="order-items">
            <p v-for="item in order.items" :key="item.id">
              {{ item.qty }}x {{ item.product.name }} ·
              {{ formatCurrency(item.unitPrice) }}
            </p>
          </div>

          <p v-if="order.address" class="order-address">
            Entrega: {{ order.address.street }}, {{ order.address.number }} -
            {{ order.address.district }} · {{ order.address.city }}/{{
              order.address.state
            }}
          </p>
        </article>
      </section>
    </main>

    <main v-else-if="currentPage === 'chat'" class="container products-shell">
      <section class="products-hero">
        <span class="auth-kicker">Comunidade</span>
        <h2>Chat da comunidade</h2>
        <p>Converse em tempo real com outros usuários da plataforma.</p>
      </section>

      <div v-if="chatLoading" class="products-state">
        <i class="bi bi-hourglass-split" /> Carregando mensagens...
      </div>

      <section v-else class="chat-shell">
        <div class="chat-messages">
          <article
            v-for="message in messages"
            :key="message.id"
            class="chat-message"
          >
            <div class="chat-avatar-wrap">
              <img
                v-if="message.user.avatarPath"
                class="chat-avatar"
                :src="getAssetUrl(message.user.avatarPath)"
                :alt="`Avatar de ${message.user.nickname}`"
              />
              <div v-else class="chat-avatar chat-avatar-fallback">
                {{ getUserInitial(message.user.nickname) }}
              </div>
            </div>
            <div class="chat-message-head">
              <strong>{{ message.user.nickname }}</strong>
              <span>{{ formatDate(message.createdAt) }}</span>
            </div>
            <p>{{ message.text }}</p>
          </article>
        </div>

        <form class="chat-form" @submit.prevent="sendMessage">
          <input
            v-model="chatText"
            type="text"
            maxlength="500"
            placeholder="Digite sua mensagem..."
            required
          />
          <button class="primary-btn" type="submit" :disabled="chatSending">
            {{ chatSending ? 'Enviando...' : 'Enviar' }}
          </button>
          <button type="button" class="ghost-btn" @click="loadMessages">
            Atualizar
          </button>
        </form>
      </section>
    </main>

    <main
      v-else-if="currentPage === 'profile'"
      class="container products-shell"
    >
      <section class="products-hero">
        <span class="auth-kicker">Minha conta</span>
        <h2>Perfil</h2>
        <p>Atualize seus dados e gerencie sua segurança.</p>
      </section>

      <div v-if="profileLoading" class="products-state">
        <i class="bi bi-hourglass-split" /> Carregando perfil...
      </div>

      <section v-else class="profile-shell">
        <section class="profile-card">
          <div class="profile-avatar-block">
            <img
              v-if="avatarPreviewUrl || profile?.avatarPath"
              class="profile-avatar"
              :src="avatarPreviewUrl || getAssetUrl(profile?.avatarPath || '')"
              :alt="`Avatar de ${profile?.nickname || currentUser?.nickname || 'usuário'}`"
            />
            <div v-else class="profile-avatar profile-avatar-fallback">
              {{
                getUserInitial(profile?.nickname || currentUser?.nickname || '')
              }}
            </div>

            <small v-if="avatarFile" class="profile-file-name">
              Imagem selecionada: {{ avatarFile.name }}
            </small>

            <label class="profile-file-label" for="profile-avatar-input">
              Selecionar imagem
            </label>
            <input
              id="profile-avatar-input"
              type="file"
              accept="image/*"
              @change="onAvatarFileChange"
            />
            <button
              class="primary-btn"
              type="button"
              :disabled="avatarUploading || !avatarFile"
              @click="uploadAvatar"
            >
              {{ avatarUploading ? 'Enviando avatar...' : 'Atualizar avatar' }}
            </button>
          </div>
        </section>

        <form class="checkout-form" @submit.prevent="saveProfile">
          <h3>Dados do perfil</h3>
          <div class="checkout-grid">
            <label>
              Nickname
              <input v-model="profileForm.nickname" type="text" required />
            </label>
            <label>
              Email
              <input v-model="profileForm.email" type="email" required />
            </label>
            <label>
              Localização
              <input v-model="profileForm.location" type="text" />
            </label>
            <label class="full-row">
              Sobre
              <input v-model="profileForm.about" type="text" />
            </label>
          </div>

          <div class="checkout-actions">
            <button class="primary-btn" type="submit" :disabled="profileSaving">
              {{ profileSaving ? 'Salvando...' : 'Salvar perfil' }}
            </button>
            <button type="button" class="ghost-btn" @click="logout">
              <i class="bi bi-box-arrow-right" /> Sair desta conta
            </button>
          </div>
        </form>

        <form class="checkout-form" @submit.prevent="changePassword">
          <h3>Alterar senha</h3>
          <div class="checkout-grid">
            <label>
              Senha atual
              <input
                v-model="passwordForm.currentPassword"
                type="password"
                minlength="6"
                required
              />
            </label>
            <label>
              Nova senha
              <input
                v-model="passwordForm.newPassword"
                type="password"
                minlength="6"
                required
              />
            </label>
            <label class="full-row">
              Confirmar nova senha
              <input
                v-model="passwordForm.confirmPassword"
                type="password"
                minlength="6"
                required
              />
            </label>
          </div>

          <div class="checkout-actions">
            <button
              class="primary-btn"
              type="submit"
              :disabled="passwordSaving"
            >
              {{ passwordSaving ? 'Alterando...' : 'Alterar senha' }}
            </button>
          </div>
        </form>
      </section>
    </main>
  </div>
</template>
