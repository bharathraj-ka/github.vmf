import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Shield, Search, Bot, BarChart3, Zap, Users } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="container mx-auto px-4 py-20">
          <div className="text-center">
            <div className="flex items-center justify-center mb-6">
              <Shield className="h-12 w-12 text-cyber-primary mr-3" />
              <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-cyber-primary to-cyber-secondary bg-clip-text text-transparent">
                cyberGuard
              </h1>
            </div>
            <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto">
              Advanced cybersecurity platform for threat detection, analysis, and defense automation
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/scan">
                <Button size="lg" className="cyber-button">
                  <Search className="mr-2 h-5 w-5" />
                  Start Scanning
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button size="lg" variant="outline">
                  <BarChart3 className="mr-2 h-5 w-5" />
                  View Dashboard
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white dark:bg-slate-900">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Comprehensive Security Suite
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Everything you need to protect your digital assets and stay ahead of emerging threats
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* File & URL Scanning */}
            <Card className="cyber-card">
              <CardHeader>
                <Search className="h-8 w-8 text-cyber-primary mb-2" />
                <CardTitle>File & URL Scanning</CardTitle>
                <CardDescription>
                  Advanced analysis of files and URLs for malware, vulnerabilities, and suspicious content
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li>• Multi-format file support</li>
                  <li>• Real-time URL analysis</li>
                  <li>• IOC extraction & matching</li>
                  <li>• YARA rule engine</li>
                </ul>
              </CardContent>
            </Card>

            {/* AI-Powered Analysis */}
            <Card className="cyber-card">
              <CardHeader>
                <Bot className="h-8 w-8 text-cyber-secondary mb-2" />
                <CardTitle>AI-Powered Analysis</CardTitle>
                <CardDescription>
                  Machine learning models for threat classification and intelligent risk assessment
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li>• ML threat detection</li>
                  <li>• Behavioral analysis</li>
                  <li>• Anomaly detection</li>
                  <li>• Confidence scoring</li>
                </ul>
              </CardContent>
            </Card>

            {/* Real-time Monitoring */}
            <Card className="cyber-card">
              <CardHeader>
                <Zap className="h-8 w-8 text-cyber-warning mb-2" />
                <CardTitle>Real-time Monitoring</CardTitle>
                <CardDescription>
                  Live threat monitoring with instant alerts and automated response capabilities
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li>• WebSocket streaming</li>
                  <li>• Live threat feeds</li>
                  <li>• Automated responses</li>
                  <li>• Event correlation</li>
                </ul>
              </CardContent>
            </Card>

            {/* Defense Automation */}
            <Card className="cyber-card">
              <CardHeader>
                <Shield className="h-8 w-8 text-cyber-success mb-2" />
                <CardTitle>Defense Automation</CardTitle>
                <CardDescription>
                  Automated threat response with policy-based actions and manual override options
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li>• Policy engine</li>
                  <li>• Automated blocking</li>
                  <li>• Incident response</li>
                  <li>• Audit logging</li>
                </ul>
              </CardContent>
            </Card>

            {/* AI Chatbot */}
            <Card className="cyber-card">
              <CardHeader>
                <Bot className="h-8 w-8 text-cyber-info mb-2" />
                <CardTitle>AI Chatbot</CardTitle>
                <CardDescription>
                  Intelligent security assistant with dual personas for technical and non-technical users
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li>• Dual AI personas</li>
                  <li>• Security guidance</li>
                  <li>• Threat explanations</li>
                  <li>• Remediation advice</li>
                </ul>
              </CardContent>
            </Card>

            {/* Enterprise Security */}
            <Card className="cyber-card">
              <CardHeader>
                <Users className="h-8 w-8 text-cyber-primary mb-2" />
                <CardTitle>Enterprise Security</CardTitle>
                <CardDescription>
                  Enterprise-grade features with role-based access, compliance, and scalability
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li>• Role-based access</li>
                  <li>• Compliance reporting</li>
                  <li>• Multi-tenant support</li>
                  <li>• API integration</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-cyber-primary to-cyber-secondary">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Secure Your Digital Assets?
          </h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Join thousands of organizations using cyberGuard to protect against evolving cyber threats
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/scan">
              <Button size="lg" variant="secondary">
                <Search className="mr-2 h-5 w-5" />
                Start Free Scan
              </Button>
            </Link>
            <Link href="/chat">
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-cyber-primary">
                <Bot className="mr-2 h-5 w-5" />
                Ask AI Assistant
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}