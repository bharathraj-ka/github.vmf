import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  QueryConstraint,
  DocumentData,
  QueryDocumentSnapshot,
  writeBatch,
  runTransaction,
  onSnapshot,
  Unsubscribe,
} from 'firebase/firestore'
import { db } from './firebase'
import type {
  User,
  ScanTask,
  Finding,
  Action,
  Policy,
  ChatMessage,
  RealtimeEvent,
  DashboardStats,
  IntegrationConfig,
} from '@/types'

// Base repository class
abstract class BaseRepository<T> {
  protected collectionName: string

  constructor(collectionName: string) {
    this.collectionName = collectionName
  }

  protected getCollection() {
    return collection(db, this.collectionName)
  }

  protected getDoc(id: string) {
    return doc(db, this.collectionName, id)
  }

  async getById(id: string): Promise<T | null> {
    try {
      const docRef = this.getDoc(id)
      const docSnap = await getDoc(docRef)
      
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as T
      }
      return null
    } catch (error) {
      console.error(`Error getting ${this.collectionName} by id:`, error)
      throw error
    }
  }

  async getAll(constraints: QueryConstraint[] = []): Promise<T[]> {
    try {
      const q = query(this.getCollection(), ...constraints)
      const querySnapshot = await getDocs(q)
      
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as T[]
    } catch (error) {
      console.error(`Error getting all ${this.collectionName}:`, error)
      throw error
    }
  }

  async create(data: Omit<T, 'id'>): Promise<T> {
    try {
      const docRef = await addDoc(this.getCollection(), data)
      return { id: docRef.id, ...data } as T
    } catch (error) {
      console.error(`Error creating ${this.collectionName}:`, error)
      throw error
    }
  }

  async update(id: string, data: Partial<T>): Promise<void> {
    try {
      const docRef = this.getDoc(id)
      await updateDoc(docRef, data)
    } catch (error) {
      console.error(`Error updating ${this.collectionName}:`, error)
      throw error
    }
  }

  async delete(id: string): Promise<void> {
    try {
      const docRef = this.getDoc(id)
      await deleteDoc(docRef)
    } catch (error) {
      console.error(`Error deleting ${this.collectionName}:`, error)
      throw error
    }
  }

  async getPaginated(
    page: number = 1,
    pageSize: number = 10,
    constraints: QueryConstraint[] = []
  ): Promise<{ data: T[]; total: number; hasMore: boolean }> {
    try {
      const q = query(
        this.getCollection(),
        ...constraints,
        orderBy('createdAt', 'desc'),
        limit(pageSize)
      )
      
      const querySnapshot = await getDocs(q)
      const data = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as T[]

      return {
        data,
        total: querySnapshot.size,
        hasMore: querySnapshot.docs.length === pageSize
      }
    } catch (error) {
      console.error(`Error getting paginated ${this.collectionName}:`, error)
      throw error
    }
  }

  subscribeToChanges(
    callback: (data: T[]) => void,
    constraints: QueryConstraint[] = []
  ): Unsubscribe {
    const q = query(this.getCollection(), ...constraints)
    
    return onSnapshot(q, (querySnapshot) => {
      const data = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as T[]
      callback(data)
    })
  }
}

// User Repository
export class UserRepository extends BaseRepository<User> {
  constructor() {
    super('users')
  }

  async getByEmail(email: string): Promise<User | null> {
    const users = await this.getAll([where('email', '==', email)])
    return users[0] || null
  }

  async getByRole(role: string): Promise<User[]> {
    return this.getAll([where('role', '==', role)])
  }
}

// Scan Task Repository
export class ScanTaskRepository extends BaseRepository<ScanTask> {
  constructor() {
    super('scanTasks')
  }

  async getByOwner(ownerId: string): Promise<ScanTask[]> {
    return this.getAll([where('ownerId', '==', ownerId)])
  }

  async getByStatus(status: string): Promise<ScanTask[]> {
    return this.getAll([where('status', '==', status)])
  }

  async getActiveScans(): Promise<ScanTask[]> {
    return this.getAll([
      where('status', 'in', ['pending', 'running'])
    ])
  }

  async updateStatus(id: string, status: string, additionalData?: Partial<ScanTask>): Promise<void> {
    const updateData: Partial<ScanTask> = { status: status as any }
    
    if (status === 'running' && !additionalData?.startedAt) {
      updateData.startedAt = new Date()
    } else if (['completed', 'failed', 'cancelled'].includes(status) && !additionalData?.finishedAt) {
      updateData.finishedAt = new Date()
    }

    if (additionalData) {
      Object.assign(updateData, additionalData)
    }

    await this.update(id, updateData)
  }
}

// Finding Repository
export class FindingRepository extends BaseRepository<Finding> {
  constructor() {
    super('findings')
  }

  async getByTaskId(taskId: string): Promise<Finding[]> {
    return this.getAll([where('taskId', '==', taskId)])
  }

  async getBySeverity(minSeverity: number): Promise<Finding[]> {
    return this.getAll([where('severity', '>=', minSeverity)])
  }

  async getByKind(kind: string): Promise<Finding[]> {
    return this.getAll([where('kind', '==', kind)])
  }

  async getCriticalFindings(): Promise<Finding[]> {
    return this.getAll([where('severity', '>=', 9)])
  }
}

// Action Repository
export class ActionRepository extends BaseRepository<Action> {
  constructor() {
    super('actions')
  }

  async getByTaskId(taskId: string): Promise<Action[]> {
    return this.getAll([where('taskId', '==', taskId)])
  }

  async getByStatus(status: string): Promise<Action[]> {
    return this.getAll([where('status', '==', status)])
  }

  async getAutonomousActions(): Promise<Action[]> {
    return this.getAll([where('autonomous', '==', true)])
  }
}

// Policy Repository
export class PolicyRepository extends BaseRepository<Policy> {
  constructor() {
    super('policies')
  }

  async getEnabledPolicies(): Promise<Policy[]> {
    return this.getAll([where('enabled', '==', true)])
  }

  async getByActionType(actionType: string): Promise<Policy[]> {
    return this.getAll([where('allowedActions', 'array-contains', actionType)])
  }
}

// Chat Message Repository
export class ChatMessageRepository extends BaseRepository<ChatMessage> {
  constructor() {
    super('chatMessages')
  }

  async getRecentMessages(limit: number = 50): Promise<ChatMessage[]> {
    return this.getAll([
      orderBy('createdAt', 'desc'),
      limit(limit)
    ])
  }

  async getByPersona(persona: string): Promise<ChatMessage[]> {
    return this.getAll([where('persona', '==', persona)])
  }
}

// Realtime Event Repository
export class RealtimeEventRepository extends BaseRepository<RealtimeEvent> {
  constructor() {
    super('realtimeEvents')
  }

  async getRecentEvents(limit: number = 100): Promise<RealtimeEvent[]> {
    return this.getAll([
      orderBy('timestamp', 'desc'),
      limit(limit)
    ])
  }

  async getByType(type: string): Promise<RealtimeEvent[]> {
    return this.getAll([where('type', '==', type)])
  }
}

// Integration Config Repository
export class IntegrationConfigRepository extends BaseRepository<IntegrationConfig> {
  constructor() {
    super('integrationConfigs')
  }

  async getEnabledIntegrations(): Promise<IntegrationConfig[]> {
    return this.getAll([where('enabled', '==', true)])
  }

  async getByProvider(provider: string): Promise<IntegrationConfig[]> {
    return this.getAll([where('provider', '==', provider)])
  }
}

// Export repository instances
export const userRepo = new UserRepository()
export const scanTaskRepo = new ScanTaskRepository()
export const findingRepo = new FindingRepository()
export const actionRepo = new ActionRepository()
export const policyRepo = new PolicyRepository()
export const chatMessageRepo = new ChatMessageRepository()
export const realtimeEventRepo = new RealtimeEventRepository()
export const integrationConfigRepo = new IntegrationConfigRepository()

// Batch operations
export async function batchCreate<T>(repository: BaseRepository<T>, items: Omit<T, 'id'>[]): Promise<T[]> {
  const batch = writeBatch(db)
  const createdItems: T[] = []

  for (const item of items) {
    const docRef = doc(collection(db, repository['collectionName']))
    batch.set(docRef, item)
    createdItems.push({ id: docRef.id, ...item } as T)
  }

  await batch.commit()
  return createdItems
}

export async function batchUpdate<T>(repository: BaseRepository<T>, updates: { id: string; data: Partial<T> }[]): Promise<void> {
  const batch = writeBatch(db)

  for (const { id, data } of updates) {
    const docRef = repository['getDoc'](id)
    batch.update(docRef, data)
  }

  await batch.commit()
}

export async function batchDelete<T>(repository: BaseRepository<T>, ids: string[]): Promise<void> {
  const batch = writeBatch(db)

  for (const id of ids) {
    const docRef = repository['getDoc'](id)
    batch.delete(docRef)
  }

  await batch.commit()
}