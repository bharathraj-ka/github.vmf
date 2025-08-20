'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  TrendingUp, 
  Activity,
  Eye,
  Zap,
  Users,
  FileText
} from 'lucide-react'
import { useAuth } from '@/components/providers'
import { formatDate, getSeverityColor, getSeverityLabel } from '@/lib/utils'

// Mock data for demonstration
const mockStats = {
  totalScans: 1247,
  activeScans: 3,
  totalFindings: 89,
  criticalFindings: 12,
  threatScore: 73,
  lastScanAt: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
  topThreats: ['Malware Detection', 'Suspicious URLs', 'Data Exfiltration'],
  recentActivity: [
    {
      id: '1',
      type: 'scan_completed',
      data: { taskId: 'task-1', findingsCount: 5, severity: 8 },
      timestamp: new Date(Date.now() - 1000 * 60 * 5),
      userId: 'user-1'
    },
    {
      id: '2',
      type: 'finding_detected',
      data: { taskId: 'task-2', finding: { title: 'Suspicious JavaScript', severity: 7 } },
      timestamp: new Date(Date.now() - 1000 * 60 * 15),
      userId: 'user-1'
    },
    {
      id: '3',
      type: 'action_executed',
      data: { action: { kind: 'block', target: 'malicious-domain.com' } },
      timestamp: new Date(Date.now() - 1000 * 60 * 25),
      userId: 'user-1'
    }
  ]
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [stats, setStats] = useState(mockStats)
  const [isConnected, setIsConnected] = useState(true)

  useEffect(() => {
    // TODO: Connect to real-time WebSocket for live updates
    const interval = setInterval(() => {
      // Simulate real-time updates
      setStats(prev => ({
        ...prev,
        activeScans: Math.floor(Math.random() * 5) + 1,
        threatScore: Math.max(0, Math.min(100, prev.threatScore + (Math.random() - 0.5) * 10))
      }))
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  const getThreatScoreColor = (score: number) => {
    if (score >= 80) return 'text-red-500'
    if (score >= 60) return 'text-orange-500'
    if (score >= 40) return 'text-yellow-500'
    return 'text-green-500'
  }

  const getThreatScoreStatus = (score: number) => {
    if (score >= 80) return 'Critical'
    if (score >= 60) return 'High'
    if (score >= 40) return 'Medium'
    return 'Low'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
              Security Dashboard
            </h1>
            <p className="text-slate-600 dark:text-slate-300">
              Real-time threat monitoring and security analytics
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <span className="text-sm text-slate-600 dark:text-slate-300">
                {isConnected ? 'Connected' : 'Disconnected'}
              </span>
            </div>
            <Badge variant="outline" className="flex items-center space-x-1">
              <Activity className="h-3 w-3" />
              <span>Live</span>
            </Badge>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="cyber-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Scans</CardTitle>
              <FileText className="h-4 w-4 text-slate-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalScans.toLocaleString()}</div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                +12% from last month
              </p>
            </CardContent>
          </Card>

          <Card className="cyber-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Scans</CardTitle>
              <Clock className="h-4 w-4 text-slate-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.activeScans}</div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Currently running
              </p>
            </CardContent>
          </Card>

          <Card className="cyber-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Findings</CardTitle>
              <AlertTriangle className="h-4 w-4 text-slate-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalFindings}</div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {stats.criticalFindings} critical
              </p>
            </CardContent>
          </Card>

          <Card className="cyber-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Threat Score</CardTitle>
              <Shield className="h-4 w-4 text-slate-500" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${getThreatScoreColor(stats.threatScore)}`}>
                {stats.threatScore}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {getThreatScoreStatus(stats.threatScore)} risk level
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Threat Score Chart */}
          <Card className="cyber-card lg:col-span-2">
            <CardHeader>
              <CardTitle>Threat Score Trend</CardTitle>
              <CardDescription>
                Real-time threat score monitoring over the last 24 hours
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Current Score</span>
                  <span className={`text-lg font-bold ${getThreatScoreColor(stats.threatScore)}`}>
                    {stats.threatScore}/100
                  </span>
                </div>
                <Progress value={stats.threatScore} className="h-3" />
                <div className="grid grid-cols-4 gap-4 text-center text-sm">
                  <div>
                    <div className="font-medium text-green-600">0-25</div>
                    <div className="text-slate-500">Low</div>
                  </div>
                  <div>
                    <div className="font-medium text-yellow-600">26-50</div>
                    <div className="text-slate-500">Medium</div>
                  </div>
                  <div>
                    <div className="font-medium text-orange-600">51-75</div>
                    <div className="text-slate-500">High</div>
                  </div>
                  <div>
                    <div className="font-medium text-red-600">76-100</div>
                    <div className="text-slate-500">Critical</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Top Threats */}
          <Card className="cyber-card">
            <CardHeader>
              <CardTitle>Top Threats</CardTitle>
              <CardDescription>
                Most detected threat types this week
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {stats.topThreats.map((threat, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className={`w-2 h-2 rounded-full ${index === 0 ? 'bg-red-500' : index === 1 ? 'bg-orange-500' : 'bg-yellow-500'}`}></div>
                      <span className="text-sm font-medium">{threat}</span>
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      {Math.floor(Math.random() * 50) + 10}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card className="cyber-card">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>
              Latest security events and actions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-center space-x-4 p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
                  <div className="flex-shrink-0">
                    {activity.type === 'scan_completed' && (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    )}
                    {activity.type === 'finding_detected' && (
                      <AlertTriangle className="h-5 w-5 text-orange-500" />
                    )}
                    {activity.type === 'action_executed' && (
                      <Zap className="h-5 w-5 text-blue-500" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-white">
                      {activity.type === 'scan_completed' && `Scan completed with ${activity.data.findingsCount} findings`}
                      {activity.type === 'finding_detected' && `Finding detected: ${activity.data.finding.title}`}
                      {activity.type === 'action_executed' && `Action executed: ${activity.data.action.kind} ${activity.data.action.target}`}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {formatDate(activity.timestamp)}
                    </p>
                  </div>
                  <div className="flex-shrink-0">
                    {activity.data.severity && (
                      <Badge className={`text-xs ${getSeverityColor(activity.data.severity)}`}>
                        {getSeverityLabel(activity.data.severity)}
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="cyber-card">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Eye className="h-5 w-5" />
                <span>Quick Scan</span>
              </CardTitle>
              <CardDescription>
                Start a new security scan
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full cyber-button">
                Start Scan
              </Button>
            </CardContent>
          </Card>

          <Card className="cyber-card">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users className="h-5 w-5" />
                <span>AI Assistant</span>
              </CardTitle>
              <CardDescription>
                Get help from our AI security expert
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full">
                Chat Now
              </Button>
            </CardContent>
          </Card>

          <Card className="cyber-card">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5" />
                <span>Reports</span>
              </CardTitle>
              <CardDescription>
                View detailed security reports
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full">
                View Reports
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}