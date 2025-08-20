'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useToast } from '@/hooks/use-toast'
import { Send, Bot, User, Shield, MessageCircle, Sparkles } from 'lucide-react'
import { useAuth } from '@/components/providers'
import { llmService } from '@/lib/llm'
import type { ChatMessage } from '@/types'

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputMessage, setInputMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [activePersona, setActivePersona] = useState<'Analyst' | 'Coach'>('Analyst')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const { toast } = useToast()
  const { user } = useAuth()

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = async () => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to use the AI assistant.",
        variant: "destructive"
      })
      return
    }

    if (!inputMessage.trim()) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      persona: activePersona,
      content: inputMessage,
      citations: [],
      createdAt: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInputMessage('')
    setIsLoading(true)

    try {
      const response = await llmService.chat([userMessage], activePersona)
      
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        persona: activePersona,
        content: response.content,
        citations: response.citations || [],
        createdAt: new Date()
      }

      setMessages(prev => [...prev, assistantMessage])
    } catch (error) {
      toast({
        title: "Chat Error",
        description: "Failed to get response from AI assistant.",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const getPersonaDescription = (persona: 'Analyst' | 'Coach') => {
    return persona === 'Analyst' 
      ? 'Technical security analysis with detailed explanations and technical recommendations'
      : 'Simple explanations and practical security advice for non-technical users'
  }

  const getPersonaIcon = (persona: 'Analyst' | 'Coach') => {
    return persona === 'Analyst' ? <Shield className="h-4 w-4" /> : <MessageCircle className="h-4 w-4" />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 py-12">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">
            AI Security Assistant
          </h1>
          <p className="text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
            Get expert security guidance from our AI-powered assistant
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Chat Interface */}
          <div className="lg:col-span-3">
            <Card className="cyber-card h-[600px] flex flex-col">
              <CardHeader className="border-b">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center space-x-2">
                      <Bot className="h-5 w-5 text-cyber-primary" />
                      <span>Security Assistant</span>
                    </CardTitle>
                    <CardDescription>
                      Ask questions about cybersecurity, threat analysis, or get security recommendations
                    </CardDescription>
                  </div>
                  <Badge variant="outline" className="flex items-center space-x-1">
                    <Sparkles className="h-3 w-3" />
                    <span>AI Powered</span>
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="flex-1 flex flex-col p-0">
                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  {messages.length === 0 ? (
                    <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                      <Bot className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p className="text-lg font-medium mb-2">Welcome to cyberGuard AI Assistant</p>
                      <p className="text-sm">
                        Choose your persona and start asking security-related questions
                      </p>
                    </div>
                  ) : (
                    messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[80%] rounded-lg p-4 ${
                            message.role === 'user'
                              ? 'bg-cyber-primary text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
                          }`}
                        >
                          <div className="flex items-start space-x-2">
                            {message.role === 'user' ? (
                              <User className="h-4 w-4 mt-1 flex-shrink-0" />
                            ) : (
                              <Bot className="h-4 w-4 mt-1 flex-shrink-0" />
                            )}
                            <div className="flex-1">
                              <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                              {message.citations && message.citations.length > 0 && (
                                <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                                    Sources:
                                  </p>
                                  <div className="space-y-1">
                                    {message.citations.map((citation, index) => (
                                      <div key={index} className="text-xs text-slate-500 dark:text-slate-400">
                                        • {citation.title}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                  
                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="bg-slate-100 dark:bg-slate-800 rounded-lg p-4 max-w-[80%]">
                        <div className="flex items-center space-x-2">
                          <Bot className="h-4 w-4" />
                          <div className="flex space-x-1">
                            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <div className="border-t p-4">
                  <div className="flex space-x-2">
                    <Input
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Ask about cybersecurity, threats, or get security advice..."
                      className="flex-1"
                      disabled={isLoading}
                    />
                    <Button
                      onClick={handleSendMessage}
                      disabled={isLoading || !inputMessage.trim()}
                      className="cyber-button"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Persona Selector */}
            <Card className="cyber-card">
              <CardHeader>
                <CardTitle>Choose Persona</CardTitle>
                <CardDescription>
                  Select how the AI should respond to your questions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs value={activePersona} onValueChange={(value) => setActivePersona(value as 'Analyst' | 'Coach')}>
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="Analyst" className="flex items-center space-x-2">
                      <Shield className="h-4 w-4" />
                      <span>Analyst</span>
                    </TabsTrigger>
                    <TabsTrigger value="Coach" className="flex items-center space-x-2">
                      <MessageCircle className="h-4 w-4" />
                      <span>Coach</span>
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
                
                <div className="mt-4 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    {getPersonaIcon(activePersona)}
                    <span className="font-medium">{activePersona}</span>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {getPersonaDescription(activePersona)}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="cyber-card">
              <CardHeader>
                <CardTitle>Quick Questions</CardTitle>
                <CardDescription>
                  Common security questions to get started
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start text-left h-auto p-3"
                  onClick={() => setInputMessage("What are the most common cybersecurity threats today?")}
                >
                  <div>
                    <p className="font-medium">Common threats</p>
                    <p className="text-xs text-slate-500">Learn about current threats</p>
                  </div>
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start text-left h-auto p-3"
                  onClick={() => setInputMessage("How can I protect my organization from phishing attacks?")}
                >
                  <div>
                    <p className="font-medium">Phishing protection</p>
                    <p className="text-xs text-slate-500">Anti-phishing strategies</p>
                  </div>
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start text-left h-auto p-3"
                  onClick={() => setInputMessage("What should I do if I suspect a security breach?")}
                >
                  <div>
                    <p className="font-medium">Incident response</p>
                    <p className="text-xs text-slate-500">Breach response steps</p>
                  </div>
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start text-left h-auto p-3"
                  onClick={() => setInputMessage("Explain the MITRE ATT&CK framework")}
                >
                  <div>
                    <p className="font-medium">MITRE ATT&CK</p>
                    <p className="text-xs text-slate-500">Threat framework</p>
                  </div>
                </Button>
              </CardContent>
            </Card>

            {/* Chat Info */}
            <Card className="cyber-card">
              <CardHeader>
                <CardTitle>About the Assistant</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
                <div className="flex items-start space-x-2">
                  <Shield className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Security Focused</p>
                    <p>Specialized in cybersecurity and threat analysis</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-2">
                  <Sparkles className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium">AI Powered</p>
                    <p>Uses advanced language models for accurate responses</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-2">
                  <MessageCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Dual Personas</p>
                    <p>Technical analyst or friendly coach mode</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}