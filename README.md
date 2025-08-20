# cyberGuard - Advanced Cybersecurity Platform

A production-grade cybersecurity platform for threat detection, analysis, and autonomous defense. Built with Next.js 14, TypeScript, and modern security practices.

![cyberGuard](https://img.shields.io/badge/cyberGuard-Advanced%20Security-blue)
![Next.js](https://img.shields.io/badge/Next.js-14-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)
![Firebase](https://img.shields.io/badge/Firebase-Auth%20%7C%20Firestore-orange)

## 🚀 Features

### Core Security Capabilities
- **File & URL Scanning**: Advanced analysis with YARA rules, IOC extraction, and ML-based threat detection
- **Real-time Monitoring**: WebSocket-powered live threat monitoring with autonomous response capabilities
- **AI-Powered Analysis**: Intelligent threat detection using machine learning and natural language processing
- **Dual-Mode AI Assistant**: Technical analyst and non-technical coach personas for different user needs

### Technical Features
- **Modern Stack**: Next.js 14 with App Router, TypeScript, Tailwind CSS
- **Real-time Communication**: WebSocket and Server-Sent Events with automatic fallback
- **Database**: Firebase Firestore with repository pattern abstraction
- **Authentication**: Firebase Auth with role-based access control
- **Vector Storage**: FAISS for local development, with Pinecone/Firestore adapters
- **Security**: Content Security Policy, input validation, rate limiting

### Enterprise Features
- **Role-based Access**: Viewer, Analyst, and Admin roles
- **Audit Logging**: Comprehensive event tracking and audit trails
- **Policy Engine**: Configurable automation policies with confidence thresholds
- **Export Capabilities**: STIX/TAXII, JSON, PDF report generation
- **Integration Ready**: VirusTotal, Shodan, Censys, and other threat intel APIs

## 🛠️ Quick Start

### Prerequisites
- Node.js 18+ 
- pnpm (recommended) or npm
- Firebase project
- OpenAI API key (optional, for AI features)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-org/cyberguard.git
   cd cyberguard
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   
   Fill in your environment variables:
   ```env
   # Firebase Configuration
   NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
   NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abcdef
   
   # LLM Configuration (Optional)
   LLM_PROVIDER=openai
   LLM_API_KEY=your_openai_api_key
   LLM_MODEL=gpt-3.5-turbo
   
   # Security Configuration
   ALLOWLIST_FILE_TYPES=pdf,docx,txt,log,csv,json,pcap,zip
   MAX_UPLOAD_MB=25
   ```

4. **Set up Firebase**
   - Create a Firebase project
   - Enable Authentication, Firestore, and Storage
   - Add your Firebase config to `.env.local`
   - Set up Firestore security rules

5. **Run the development server**
   ```bash
   pnpm dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
cyberguard/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes
│   ├── chat/              # AI Assistant page
│   ├── dashboard/         # Real-time dashboard
│   ├── scan/              # File/URL scanning
│   └── layout.tsx         # Root layout
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   └── providers.tsx     # Context providers
├── lib/                  # Core services and utilities
│   ├── db.ts            # Database abstraction
│   ├── firebase.ts      # Firebase configuration
│   ├── llm.ts           # LLM service
│   ├── realtime.ts      # WebSocket/SSE service
│   ├── scan.ts          # Scanning service
│   └── utils.ts         # Utility functions
├── types/               # TypeScript type definitions
├── hooks/               # Custom React hooks
└── public/              # Static assets
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `NEXT_PUBLIC_FIREBASE_*` | Firebase configuration | Yes | - |
| `LLM_PROVIDER` | LLM provider (openai/anthropic/ollama) | No | openai |
| `LLM_API_KEY` | API key for LLM provider | No | - |
| `ALLOWLIST_FILE_TYPES` | Comma-separated allowed file types | No | pdf,docx,txt,log,csv,json,pcap,zip |
| `MAX_UPLOAD_MB` | Maximum file upload size in MB | No | 25 |
| `REALTIME_PROVIDER` | Real-time provider (ws/sse) | No | ws |

### Firebase Setup

1. **Create Firestore collections**:
   ```javascript
   // Collections to create:
   - users
   - scanTasks
   - findings
   - actions
   - policies
   - chatMessages
   - realtimeEvents
   - integrationConfigs
   ```

2. **Set up Firestore security rules**:
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       // Users can read/write their own data
       match /users/{userId} {
         allow read, write: if request.auth != null && request.auth.uid == userId;
       }
       
       // Scan tasks belong to users
       match /scanTasks/{taskId} {
         allow read, write: if request.auth != null && 
           resource.data.ownerId == request.auth.uid;
       }
       
       // Similar rules for other collections...
     }
   }
   ```

## 🚀 Deployment

### Vercel (Recommended)

1. **Connect your repository to Vercel**
2. **Set environment variables** in Vercel dashboard
3. **Deploy** with automatic builds

### Docker

1. **Build the image**:
   ```bash
   docker build -t cyberguard .
   ```

2. **Run the container**:
   ```bash
   docker run -p 3000:3000 --env-file .env.local cyberguard
   ```

### Firebase Functions (Backend)

For heavy processing tasks, deploy to Firebase Functions:

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login and initialize
firebase login
firebase init functions

# Deploy functions
firebase deploy --only functions
```

## 🔒 Security Features

### Input Validation
- File type allowlisting
- File size limits
- URL validation and sanitization
- Content Security Policy headers

### Authentication & Authorization
- Firebase Auth integration
- Role-based access control
- JWT token validation
- Session management

### Data Protection
- PII redaction by default
- Encrypted data transmission
- Secure file storage
- Audit logging

## 🤖 AI Features

### LLM Integration
- **OpenAI GPT**: Default provider with GPT-3.5/4 support
- **Anthropic Claude**: Alternative provider for enhanced reasoning
- **Ollama**: Local deployment option for privacy

### AI Assistant Personas
- **Analyst Mode**: Technical security analysis with detailed explanations
- **Coach Mode**: Non-technical guidance with simple explanations

### AI Capabilities
- Threat classification and analysis
- Automated report generation
- Remediation recommendations
- Natural language query processing

## 📊 API Documentation

### File Scan
```bash
POST /api/scan/file
Content-Type: multipart/form-data
Authorization: Bearer <firebase_token>

{
  "file": <file>,
  "includeScreenshots": false,
  "includeNetwork": false,
  "customRules": ["rule1", "rule2"]
}
```

### URL Scan
```bash
POST /api/scan/url
Content-Type: application/json
Authorization: Bearer <firebase_token>

{
  "url": "https://example.com",
  "settings": {
    "includeScreenshots": true,
    "includeNetwork": true
  }
}
```

### Chat API
```bash
POST /api/chat
Content-Type: application/json
Authorization: Bearer <firebase_token>

{
  "messages": [
    {
      "role": "user",
      "content": "What are common phishing indicators?"
    }
  ],
  "persona": "Analyst",
  "context": "Security analysis context"
}
```

## 🧪 Testing

### Run Tests
```bash
# Unit tests
pnpm test

# E2E tests
pnpm test:e2e

# Test with UI
pnpm test:ui
```

### Test Coverage
```bash
pnpm test --coverage
```

## 📈 Monitoring & Analytics

### Built-in Monitoring
- Real-time performance metrics
- Error tracking and logging
- User activity analytics
- Security event monitoring

### Integration Options
- **Sentry**: Error tracking and performance monitoring
- **Google Analytics**: User behavior analytics
- **Custom Webhooks**: Real-time event notifications

## 🤝 Contributing

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Commit your changes**: `git commit -m 'Add amazing feature'`
4. **Push to the branch**: `git push origin feature/amazing-feature`
5. **Open a Pull Request**

### Development Guidelines
- Follow TypeScript best practices
- Write comprehensive tests
- Update documentation
- Follow security best practices

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: [docs.cyberguard.app](https://docs.cyberguard.app)
- **Issues**: [GitHub Issues](https://github.com/your-org/cyberguard/issues)
- **Discussions**: [GitHub Discussions](https://github.com/your-org/cyberguard/discussions)
- **Email**: support@cyberguard.app

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) for the amazing React framework
- [Firebase](https://firebase.google.com/) for backend services
- [shadcn/ui](https://ui.shadcn.com/) for beautiful UI components
- [Tailwind CSS](https://tailwindcss.com/) for utility-first styling
- [OpenAI](https://openai.com/) for AI capabilities

---

**cyberGuard** - Protecting digital assets with advanced cybersecurity intelligence.