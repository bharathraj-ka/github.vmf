'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useToast } from '@/hooks/use-toast'
import { Upload, Link as LinkIcon, FileText, AlertTriangle, CheckCircle } from 'lucide-react'
import { useDropzone } from 'react-dropzone'
import { scanService } from '@/lib/scan'
import { useAuth } from '@/components/providers'
import { formatFileSize, getSeverityColor, getSeverityLabel } from '@/lib/utils'

export default function ScanPage() {
  const [activeTab, setActiveTab] = useState('file')
  const [url, setUrl] = useState('')
  const [isScanning, setIsScanning] = useState(false)
  const [scanResults, setScanResults] = useState<any>(null)
  const { toast } = useToast()
  const { user } = useAuth()

  const onDrop = async (acceptedFiles: File[]) => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to scan files.",
        variant: "destructive"
      })
      return
    }

    if (acceptedFiles.length === 0) return

    const file = acceptedFiles[0]
    setIsScanning(true)
    setScanResults(null)

    try {
      const result = await scanService.scanFile(file, user.id)
      setScanResults(result)
      toast({
        title: "Scan Complete",
        description: `Found ${result.findings.length} findings in ${file.name}`,
      })
    } catch (error) {
      toast({
        title: "Scan Failed",
        description: error.message,
        variant: "destructive"
      })
    } finally {
      setIsScanning(false)
    }
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt'],
      'text/csv': ['.csv'],
      'application/json': ['.json'],
      'application/zip': ['.zip'],
      'application/x-pcap': ['.pcap'],
      'text/x-log': ['.log']
    },
    maxFiles: 1,
    maxSize: 25 * 1024 * 1024 // 25MB
  })

  const handleUrlScan = async () => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to scan URLs.",
        variant: "destructive"
      })
      return
    }

    if (!url.trim()) {
      toast({
        title: "URL Required",
        description: "Please enter a valid URL to scan.",
        variant: "destructive"
      })
      return
    }

    setIsScanning(true)
    setScanResults(null)

    try {
      const result = await scanService.scanUrl(url.trim(), user.id)
      setScanResults(result)
      toast({
        title: "Scan Complete",
        description: `Found ${result.findings.length} findings for ${url}`,
      })
    } catch (error) {
      toast({
        title: "Scan Failed",
        description: error.message,
        variant: "destructive"
      })
    } finally {
      setIsScanning(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">
            Security Scanner
          </h1>
          <p className="text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
            Analyze files and URLs for security threats using advanced detection algorithms
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Scan Interface */}
          <div className="space-y-6">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="file" className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  File Scan
                </TabsTrigger>
                <TabsTrigger value="url" className="flex items-center gap-2">
                  <LinkIcon className="h-4 w-4" />
                  URL Scan
                </TabsTrigger>
              </TabsList>

              <TabsContent value="file" className="space-y-4">
                <Card className="cyber-card">
                  <CardHeader>
                    <CardTitle>File Analysis</CardTitle>
                    <CardDescription>
                      Upload a file to analyze it for security threats, malware, and suspicious content
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div
                      {...getRootProps()}
                      className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                        isDragActive
                          ? 'border-cyber-primary bg-cyber-primary/5'
                          : 'border-slate-300 dark:border-slate-600 hover:border-cyber-primary'
                      }`}
                    >
                      <input {...getInputProps()} />
                      <Upload className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                      {isDragActive ? (
                        <p className="text-cyber-primary font-medium">Drop the file here...</p>
                      ) : (
                        <div>
                          <p className="text-slate-600 dark:text-slate-300 mb-2">
                            Drag & drop a file here, or click to select
                          </p>
                          <p className="text-sm text-slate-500 dark:text-slate-400">
                            Supports PDF, DOCX, TXT, CSV, JSON, ZIP, PCAP, LOG (max 25MB)
                          </p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="url" className="space-y-4">
                <Card className="cyber-card">
                  <CardHeader>
                    <CardTitle>URL Analysis</CardTitle>
                    <CardDescription>
                      Enter a URL to analyze the website for security threats and suspicious content
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="url">Website URL</Label>
                      <Input
                        id="url"
                        type="url"
                        placeholder="https://example.com"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        className="w-full"
                      />
                    </div>
                    <Button
                      onClick={handleUrlScan}
                      disabled={isScanning || !url.trim()}
                      className="w-full cyber-button"
                    >
                      {isScanning ? 'Scanning...' : 'Scan URL'}
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>

            {/* Scan Progress */}
            {isScanning && (
              <Card className="cyber-card">
                <CardContent className="pt-6">
                  <div className="flex items-center space-x-4">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyber-primary"></div>
                    <div>
                      <p className="font-medium">Scanning in progress...</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        Analyzing content for security threats
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Results */}
          <div className="space-y-6">
            <Card className="cyber-card">
              <CardHeader>
                <CardTitle>Scan Results</CardTitle>
                <CardDescription>
                  {scanResults ? 'Analysis completed' : 'No scan results yet'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {scanResults ? (
                  <div className="space-y-6">
                    {/* Summary */}
                    <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-4">
                      <h3 className="font-semibold mb-2">Scan Summary</h3>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-slate-500 dark:text-slate-400">Target:</span>
                          <p className="font-medium">{scanResults.task.type === 'file' ? 'File Upload' : url}</p>
                        </div>
                        <div>
                          <span className="text-slate-500 dark:text-slate-400">Findings:</span>
                          <p className="font-medium">{scanResults.findings.length}</p>
                        </div>
                        <div>
                          <span className="text-slate-500 dark:text-slate-400">Status:</span>
                          <p className="font-medium capitalize">{scanResults.task.status}</p>
                        </div>
                        <div>
                          <span className="text-slate-500 dark:text-slate-400">Duration:</span>
                          <p className="font-medium">
                            {scanResults.task.finishedAt && scanResults.task.startedAt
                              ? `${Math.round((new Date(scanResults.task.finishedAt).getTime() - new Date(scanResults.task.startedAt).getTime()) / 1000)}s`
                              : 'N/A'}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Findings */}
                    {scanResults.findings.length > 0 ? (
                      <div className="space-y-4">
                        <h3 className="font-semibold">Findings</h3>
                        <div className="space-y-3">
                          {scanResults.findings.map((finding: any) => (
                            <div
                              key={finding.id}
                              className="border rounded-lg p-4 space-y-2"
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex items-center space-x-2">
                                  <AlertTriangle className={`h-4 w-4 ${getSeverityColor(finding.severity)}`} />
                                  <h4 className="font-medium">{finding.title}</h4>
                                </div>
                                <span className={`px-2 py-1 rounded text-xs font-medium ${getSeverityColor(finding.severity)}`}>
                                  {getSeverityLabel(finding.severity)}
                                </span>
                              </div>
                              <p className="text-sm text-slate-600 dark:text-slate-300">
                                {finding.description}
                              </p>
                              <div className="flex items-center space-x-4 text-xs text-slate-500 dark:text-slate-400">
                                <span>Type: {finding.kind}</span>
                                <span>Confidence: {Math.round(finding.confidence * 100)}%</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <CheckCircle className="h-12 w-12 text-cyber-secondary mx-auto mb-4" />
                        <p className="text-cyber-secondary font-medium">No threats detected</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          The scan completed successfully with no security issues found
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                    <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No scan results yet</p>
                    <p className="text-sm">Upload a file or enter a URL to start scanning</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}