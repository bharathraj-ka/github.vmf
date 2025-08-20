import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Shield, Search, Bot, BarChart3, Zap, Users } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <div className="flex justify-center mb-8">
              <div className="relative">
                <div className="absolute inset-0 bg-cyber-primary rounded-full blur-3xl opacity-20 animate-pulse"></div>
                <div className="relative bg-cyber-primary rounded-full p-4">
                  <Shield className="h-12 w-12 text-white" />
                </div>
              </div>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold text-slate-900 dark:text-white mb-6">
              cyber
              <span className="text-cyber-primary">Guard</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-slate-600 dark:text-slate-300 mb-8 max-w-3xl mx-auto">
              Advanced cybersecurity platform for threat detection, analysis, and autonomous defense
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="cyber-button text-lg px-8 py-4">
                <Link href="/scan">
                  Start Scanning
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="text-lg px-8 py-4">
                <Link href="/dashboard">
                  View Dashboard
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-white dark:bg-slate-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">
              Comprehensive Security Suite
            </h2>
            <p className="text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
              From file analysis to real-time threat monitoring, cyberGuard provides everything you need for modern cybersecurity
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="cyber-card hover:scale-105 transition-transform duration-300">
              <CardHeader>
                <div className="w-12 h-12 bg-cyber-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <Search className="h-6 w-6 text-cyber-primary" />
                </div>
                <CardTitle>File & URL Scanning</CardTitle>
                <CardDescription>
                  Advanced analysis of files and URLs with YARA rules, IOC extraction, and ML-based threat detection
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                  <li>• Multi-format file support (PDF, DOCX, ZIP, etc.)</li>
                  <li>• Real-time URL analysis and classification</li>
                  <li>• Pattern matching with custom YARA rules</li>
                  <li>• IOC extraction and threat intelligence</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="cyber-card hover:scale-105 transition-transform duration-300">
              <CardHeader>
                <div className="w-12 h-12 bg-cyber-secondary/10 rounded-lg flex items-center justify-center mb-4">
                  <Bot className="h-6 w-6 text-cyber-secondary" />
                </div>
                <CardTitle>AI-Powered Analysis</CardTitle>
                <CardDescription>
                  Intelligent threat detection using machine learning and natural language processing
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                  <li>• ML-based anomaly detection</li>
                  <li>• Natural language threat analysis</li>
                  <li>• Automated risk scoring and classification</li>
                  <li>• Intelligent remediation recommendations</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="cyber-card hover:scale-105 transition-transform duration-300">
              <CardHeader>
                <div className="w-12 h-12 bg-cyber-warning/10 rounded-lg flex items-center justify-center mb-4">
                  <BarChart3 className="h-6 w-6 text-cyber-warning" />
                </div>
                <CardTitle>Real-time Monitoring</CardTitle>
                <CardDescription>
                  Live threat monitoring with WebSocket connectivity and autonomous response capabilities
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                  <li>• Real-time event streaming</li>
                  <li>• Autonomous threat response</li>
                  <li>• Policy-based automation</li>
                  <li>• Live dashboard with metrics</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="cyber-card hover:scale-105 transition-transform duration-300">
              <CardHeader>
                <div className="w-12 h-12 bg-cyber-info/10 rounded-lg flex items-center justify-center mb-4">
                  <Zap className="h-6 w-6 text-cyber-info" />
                </div>
                <CardTitle>Defense Automation</CardTitle>
                <CardDescription>
                  Automated threat response with configurable policies and manual override capabilities
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                  <li>• Policy-driven automation</li>
                  <li>• Manual action controls</li>
                  <li>• Audit trail and rollback</li>
                  <li>• Integration with security tools</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="cyber-card hover:scale-105 transition-transform duration-300">
              <CardHeader>
                <div className="w-12 h-12 bg-cyber-success/10 rounded-lg flex items-center justify-center mb-4">
                  <Users className="h-6 w-6 text-cyber-success" />
                </div>
                <CardTitle>AI Chatbot Assistant</CardTitle>
                <CardDescription>
                  Dual-mode AI assistant for both technical analysts and non-technical users
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                  <li>• Technical analyst mode</li>
                  <li>• Non-technical coach mode</li>
                  <li>• Context-aware responses</li>
                  <li>• Knowledge base integration</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="cyber-card hover:scale-105 transition-transform duration-300">
              <CardHeader>
                <div className="w-12 h-12 bg-cyber-danger/10 rounded-lg flex items-center justify-center mb-4">
                  <Shield className="h-6 w-6 text-cyber-danger" />
                </div>
                <CardTitle>Enterprise Security</CardTitle>
                <CardDescription>
                  Role-based access control, audit logging, and enterprise-grade security features
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                  <li>• Role-based access control</li>
                  <li>• Comprehensive audit logging</li>
                  <li>• Enterprise integrations</li>
                  <li>• Compliance reporting</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-cyber-primary">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-white mb-4">
            Ready to Secure Your Digital Assets?
          </h2>
          <p className="text-xl text-cyber-primary-foreground/90 mb-8 max-w-2xl mx-auto">
            Join thousands of security professionals who trust cyberGuard for their cybersecurity needs
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" variant="secondary" className="text-lg px-8 py-4">
              <Link href="/scan">
                Start Free Scan
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="text-lg px-8 py-4 border-white text-white hover:bg-white hover:text-cyber-primary">
              <Link href="/chat">
                Try AI Assistant
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}