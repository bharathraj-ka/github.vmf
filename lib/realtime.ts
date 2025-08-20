import { Server as SocketIOServer } from 'socket.io'
import { Server as HTTPServer } from 'http'
import { realtimeEventRepo } from './db'
import { generateId } from './utils'
import type { RealtimeEvent, WebSocketEvent } from '@/types'

export interface RealtimeConfig {
  provider: 'ws' | 'sse'
  port?: number
  cors?: {
    origin: string | string[]
    credentials: boolean
  }
}

export class RealtimeService {
  private static instance: RealtimeService
  private io?: SocketIOServer
  private config: RealtimeConfig
  private eventSubscribers: Map<string, (event: RealtimeEvent) => void> = new Map()

  constructor(config: RealtimeConfig) {
    this.config = config
  }

  static getInstance(config?: RealtimeConfig): RealtimeService {
    if (!RealtimeService.instance) {
      RealtimeService.instance = new RealtimeService(config || { provider: 'ws' })
    }
    return RealtimeService.instance
  }

  initialize(server: HTTPServer) {
    if (this.config.provider === 'ws') {
      this.initializeWebSocket(server)
    }
  }

  private initializeWebSocket(server: HTTPServer) {
    this.io = new SocketIOServer(server, {
      cors: this.config.cors || {
        origin: process.env.NEXT_PUBLIC_FRONTEND_URL || "http://localhost:3000",
        credentials: true
      },
      transports: ['websocket', 'polling']
    })

    this.io.on('connection', (socket) => {
      console.log('Client connected:', socket.id)

      // Join user to their room
      socket.on('join-user', (userId: string) => {
        socket.join(`user:${userId}`)
        console.log(`User ${userId} joined their room`)
      })

      // Join scan task room
      socket.on('join-scan', (taskId: string) => {
        socket.join(`scan:${taskId}`)
        console.log(`Client joined scan room: ${taskId}`)
      })

      // Join dashboard room
      socket.on('join-dashboard', () => {
        socket.join('dashboard')
        console.log('Client joined dashboard room')
      })

      // Handle manual actions
      socket.on('execute-action', async (actionData) => {
        try {
          // TODO: Implement action execution logic
          console.log('Executing action:', actionData)
          
          // Emit action result
          socket.emit('action-result', {
            id: actionData.id,
            success: true,
            message: 'Action executed successfully'
          })
        } catch (error) {
          socket.emit('action-result', {
            id: actionData.id,
            success: false,
            message: error.message
          })
        }
      })

      socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id)
      })
    })
  }

  async emitEvent(event: RealtimeEvent): Promise<void> {
    try {
      // Store event in database
      await realtimeEventRepo.create(event)

      // Emit to WebSocket if available
      if (this.io) {
        // Emit to specific user room
        if (event.userId) {
          this.io.to(`user:${event.userId}`).emit('event', event)
        }

        // Emit to dashboard room
        this.io.to('dashboard').emit('event', event)

        // Emit to specific scan room if applicable
        if (event.data?.taskId) {
          this.io.to(`scan:${event.data.taskId}`).emit('event', event)
        }

        // Emit to all clients for global events
        this.io.emit('event', event)
      }

      // Notify subscribers
      this.eventSubscribers.forEach(callback => {
        try {
          callback(event)
        } catch (error) {
          console.error('Error in event subscriber:', error)
        }
      })

    } catch (error) {
      console.error('Error emitting realtime event:', error)
    }
  }

  async emitScanProgress(taskId: string, progress: {
    status: string
    message: string
    percentage?: number
    findings?: number
  }): Promise<void> {
    const event: RealtimeEvent = {
      id: generateId(),
      type: 'scan_progress',
      data: {
        taskId,
        ...progress
      },
      timestamp: new Date()
    }

    await this.emitEvent(event)
  }

  async emitFindingDetected(taskId: string, finding: any): Promise<void> {
    const event: RealtimeEvent = {
      id: generateId(),
      type: 'finding_detected',
      data: {
        taskId,
        finding
      },
      timestamp: new Date()
    }

    await this.emitEvent(event)
  }

  async emitActionExecuted(action: any): Promise<void> {
    const event: RealtimeEvent = {
      id: generateId(),
      type: 'action_executed',
      data: {
        action
      },
      timestamp: new Date(),
      userId: action.requestedBy
    }

    await this.emitEvent(event)
  }

  async emitAlert(alert: {
    type: string
    title: string
    message: string
    severity: number
    userId?: string
  }): Promise<void> {
    const event: RealtimeEvent = {
      id: generateId(),
      type: 'alert_triggered',
      data: alert,
      timestamp: new Date(),
      userId: alert.userId
    }

    await this.emitEvent(event)
  }

  subscribe(callback: (event: RealtimeEvent) => void): string {
    const id = generateId()
    this.eventSubscribers.set(id, callback)
    return id
  }

  unsubscribe(id: string): void {
    this.eventSubscribers.delete(id)
  }

  // SSE (Server-Sent Events) support
  createSSEHandler() {
    return (req: any, res: any) => {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Cache-Control'
      })

      const clientId = generateId()
      console.log('SSE client connected:', clientId)

      // Send initial connection message
      res.write(`data: ${JSON.stringify({
        type: 'connected',
        clientId,
        timestamp: new Date().toISOString()
      })}\n\n`)

      // Subscribe to events
      const subscriptionId = this.subscribe((event) => {
        try {
          res.write(`data: ${JSON.stringify(event)}\n\n`)
        } catch (error) {
          console.error('Error sending SSE event:', error)
          this.unsubscribe(subscriptionId)
        }
      })

      // Handle client disconnect
      req.on('close', () => {
        console.log('SSE client disconnected:', clientId)
        this.unsubscribe(subscriptionId)
      })
    }
  }

  // Get recent events for a user
  async getRecentEvents(userId?: string, limit: number = 50): Promise<RealtimeEvent[]> {
    try {
      if (userId) {
        return await realtimeEventRepo.getAll([
          { field: 'userId', operator: 'eq', value: userId },
          { field: 'timestamp', operator: 'orderBy', value: 'desc' },
          { field: 'limit', operator: 'limit', value: limit }
        ])
      } else {
        return await realtimeEventRepo.getRecentEvents(limit)
      }
    } catch (error) {
      console.error('Error getting recent events:', error)
      return []
    }
  }

  // Get events by type
  async getEventsByType(type: string, limit: number = 50): Promise<RealtimeEvent[]> {
    try {
      return await realtimeEventRepo.getByType(type)
    } catch (error) {
      console.error('Error getting events by type:', error)
      return []
    }
  }

  // Cleanup old events (run periodically)
  async cleanupOldEvents(daysToKeep: number = 30): Promise<void> {
    try {
      const cutoffDate = new Date()
      cutoffDate.setDate(cutoffDate.getDate() - daysToKeep)

      // TODO: Implement cleanup logic in repository
      console.log('Cleaning up events older than:', cutoffDate)
    } catch (error) {
      console.error('Error cleaning up old events:', error)
    }
  }
}

// Client-side WebSocket service
export class WebSocketClient {
  private socket: any
  private url: string
  private reconnectAttempts = 0
  private maxReconnectAttempts = 5
  private reconnectDelay = 1000
  private eventListeners: Map<string, ((data: any) => void)[]> = new Map()

  constructor(url: string) {
    this.url = url
  }

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.socket = new WebSocket(this.url)

        this.socket.onopen = () => {
          console.log('WebSocket connected')
          this.reconnectAttempts = 0
          resolve()
        }

        this.socket.onmessage = (event: MessageEvent) => {
          try {
            const data = JSON.parse(event.data)
            this.handleMessage(data)
          } catch (error) {
            console.error('Error parsing WebSocket message:', error)
          }
        }

        this.socket.onclose = () => {
          console.log('WebSocket disconnected')
          this.handleReconnect()
        }

        this.socket.onerror = (error: any) => {
          console.error('WebSocket error:', error)
          reject(error)
        }

      } catch (error) {
        reject(error)
      }
    })
  }

  private handleReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++
      const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1)
      
      console.log(`Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts})`)
      
      setTimeout(() => {
        this.connect().catch(error => {
          console.error('Reconnection failed:', error)
        })
      }, delay)
    } else {
      console.error('Max reconnection attempts reached')
    }
  }

  private handleMessage(data: any) {
    const listeners = this.eventListeners.get(data.type) || []
    listeners.forEach(listener => {
      try {
        listener(data)
      } catch (error) {
        console.error('Error in event listener:', error)
      }
    })
  }

  emit(event: string, data: any) {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify({ type: event, data }))
    }
  }

  on(event: string, callback: (data: any) => void) {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, [])
    }
    this.eventListeners.get(event)!.push(callback)
  }

  off(event: string, callback: (data: any) => void) {
    const listeners = this.eventListeners.get(event)
    if (listeners) {
      const index = listeners.indexOf(callback)
      if (index > -1) {
        listeners.splice(index, 1)
      }
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.close()
    }
  }
}

// Export singleton instance
export const realtimeService = RealtimeService.getInstance({
  provider: (process.env.REALTIME_PROVIDER as 'ws' | 'sse') || 'ws'
})