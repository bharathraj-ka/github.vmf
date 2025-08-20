// Core data models for cyberGuard application

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'viewer' | 'analyst' | 'admin';
  avatar?: string;
  createdAt: Date;
  lastLoginAt: Date;
  preferences: UserPreferences;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  notifications: {
    email: boolean;
    push: boolean;
    realtime: boolean;
  };
  autonomy: {
    enabled: boolean;
    confidenceThreshold: number;
  };
}

export interface ScanTask {
  id: string;
  type: 'file' | 'url' | 'crawl';
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
  createdAt: Date;
  startedAt?: Date;
  finishedAt?: Date;
  ownerId: string;
  settings: ScanSettings;
  artifacts: Artifact[];
  findings: Finding[];
  summary?: ScanSummary;
}

export interface ScanSettings {
  depth?: number;
  rateLimit?: number;
  includeScreenshots?: boolean;
  includeNetwork?: boolean;
  customRules?: string[];
  integrations?: string[];
}

export interface Artifact {
  id: string;
  type: 'file' | 'screenshot' | 'network' | 'text' | 'binary';
  name: string;
  size?: number;
  mimeType?: string;
  url?: string;
  content?: string;
  metadata?: Record<string, any>;
  createdAt: Date;
}

export interface Finding {
  id: string;
  taskId: string;
  kind: 'yara' | 'sigma' | 'ioc' | 'ml' | 'manual' | 'heuristic';
  title: string;
  description: string;
  evidenceRef: string[];
  mitre?: {
    tactic: string;
    technique: string;
    subtechnique?: string;
  };
  cvss?: {
    base: number;
    vector: string;
    temporal?: number;
    environmental?: number;
  };
  severity: number; // 0-10
  confidence: number; // 0-1
  iocs: string[];
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ScanSummary {
  totalFindings: number;
  severityBreakdown: {
    critical: number;
    high: number;
    medium: number;
    low: number;
    info: number;
  };
  topIocs: string[];
  mitreMatrix: Record<string, string[]>;
  riskScore: number; // 0-100
  recommendations: string[];
}

export interface Action {
  id: string;
  taskId?: string;
  kind: 'block' | 'notify' | 'export' | 'isolate' | 'quarantine';
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
  requestedBy: string;
  autonomous: boolean;
  policyId?: string;
  details: ActionDetails;
  result?: ActionResult;
  createdAt: Date;
  executedAt?: Date;
}

export interface ActionDetails {
  target: string;
  parameters: Record<string, any>;
  metadata?: Record<string, any>;
}

export interface ActionResult {
  success: boolean;
  message: string;
  data?: any;
  error?: string;
}

export interface Policy {
  id: string;
  name: string;
  description: string;
  conditions: PolicyCondition[];
  minConfidence: number;
  allowedActions: string[];
  enabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface PolicyCondition {
  field: string;
  operator: 'eq' | 'ne' | 'gt' | 'gte' | 'lt' | 'lte' | 'in' | 'nin' | 'contains' | 'regex';
  value: any;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  persona: 'Analyst' | 'Coach';
  content: string;
  citations: Citation[];
  createdAt: Date;
}

export interface Citation {
  type: 'finding' | 'policy' | 'knowledge' | 'external';
  id: string;
  title: string;
  url?: string;
  snippet?: string;
}

export interface ThreatIntel {
  provider: string;
  data: Record<string, any>;
  confidence: number;
  lastUpdated: Date;
}

export interface VectorDocument {
  id: string;
  content: string;
  metadata: {
    source: string;
    type: string;
    tags: string[];
    createdAt: Date;
  };
  embedding?: number[];
}

export interface RealtimeEvent {
  id: string;
  type: 'scan_started' | 'scan_completed' | 'finding_detected' | 'action_executed' | 'alert_triggered';
  data: any;
  timestamp: Date;
  userId?: string;
}

export interface DashboardStats {
  totalScans: number;
  activeScans: number;
  totalFindings: number;
  criticalFindings: number;
  threatScore: number;
  lastScanAt?: Date;
  topThreats: string[];
  recentActivity: RealtimeEvent[];
}

export interface IntegrationConfig {
  id: string;
  name: string;
  provider: string;
  enabled: boolean;
  config: Record<string, any>;
  lastSync?: Date;
}

export interface ExportFormat {
  id: string;
  name: string;
  format: 'json' | 'csv' | 'pdf' | 'stix' | 'taxii';
  template?: string;
  fields: string[];
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// WebSocket event types
export interface WebSocketEvent {
  type: string;
  data: any;
  timestamp: Date;
}

// Form validation schemas
export interface ScanFormData {
  type: 'file' | 'url' | 'crawl';
  target: string;
  settings: Partial<ScanSettings>;
}

export interface ChatFormData {
  message: string;
  persona: 'Analyst' | 'Coach';
}

// Utility types
export type SeverityLevel = 'critical' | 'high' | 'medium' | 'low' | 'info';
export type ScanStatus = 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
export type ActionStatus = 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
export type UserRole = 'viewer' | 'analyst' | 'admin';
export type Theme = 'light' | 'dark' | 'system';
export type LLMProvider = 'openai' | 'anthropic' | 'ollama';
export type VectorBackend = 'faiss' | 'pinecone' | 'firestore';
export type RealtimeProvider = 'ws' | 'sse';