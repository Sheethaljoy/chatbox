import { http, HttpResponse } from 'msw'

const users = new Map()
const conversations = new Map()
const tokenToEmail = new Map()

users.set('test@sample.com', {
  id: '1',
  email: 'test@sample.com',
  password: 'pass123',
  name: 'Test User'
})

users.set('test2@sample.com', {
  id: '2',
  email: 'test2@sample.com',
  password: 'pass123',
  name: 'Test User2'
})

users.set('test3@sample.com', {
  id: '3',
  email: 'test3@sample.com',
  password: 'pass123',
  name: 'Test User3'
})

export const handlers = [
  http.post('/api/auth/register', async ({ request }) => {
    const { email, password, name } = await request.json()

    if (users.has(email)) {
      return HttpResponse.json(
        { message: 'User already exists' },
        { status: 409 }
      )
    }

    users.set(email, { email, password, name })
    const token = `mock-jwt-token-${Date.now()}`
    tokenToEmail.set(token, email)

    return HttpResponse.json(
      { token, user: { email, name } },
      { status: 201 }
    )
  }),

  http.post('/api/auth/login', async ({ request }) => {
    const { email, password } = await request.json()
    const user = users.get(email)

    if (!user || user.password !== password) {
      return HttpResponse.json(
        { message: 'Invalid email or password' },
        { status: 401 }
      )
    }

    const token = `mock-jwt-token-${Date.now()}`
    tokenToEmail.set(token, email)

    return HttpResponse.json(
      { token, user: { email: user.email, name: user.name } },
      { status: 200 }
    )
  }),

  http.get('/api/users', ({ request }) => {
    const authHeader = request.headers.get('Authorization') || ''
    const token = authHeader.startsWith('Bearer ')
      ? authHeader.substring('Bearer '.length)
      : null
    const currentEmail = token ? tokenToEmail.get(token) : null

    const userList = Array.from(users.values())
      .map(({ password, ...user }) => user)
      .filter(user => (currentEmail ? user.email !== currentEmail : true))

    return HttpResponse.json(userList)
  }),

  http.get('/api/conversations', () => {
    const conversationList = Array.from(conversations.values())
    return HttpResponse.json(conversationList)
  }),

  http.post('/api/conversations', async ({ request }) => {
    const { userId } = await request.json()
    const user = Array.from(users.values()).find(u => u.id === userId)
    
    if (!user) {
      return HttpResponse.json(
        { message: 'User not found' },
        { status: 404 }
      )
    }

    const conversationId = Date.now().toString()
    const conversation = {
      id: conversationId,
      name: user.name,
      lastMessage: null,
      timestamp: new Date().toISOString(),
      participants: [userId]
    }

    conversations.set(conversationId, conversation)
    return HttpResponse.json(conversation)
  }),

  http.get('/api/conversations/:conversationId/messages', () => {
    return HttpResponse.json({
      messages: [
        {
          id: '1',
          sender: 'user1@example.com',
          content: 'Hello there!',
          timestamp: new Date().toISOString()
        }
      ],
      page: 1,
      totalPages: 1
    })
  }),

  http.post('/api/conversations/:conversationId/messages', async ({ request }) => {
    const { content } = await request.json()
    return HttpResponse.json({
      id: Date.now().toString(),
      content,
      sender: 'user1@example.com',
      timestamp: new Date().toISOString()
    })
  })
]