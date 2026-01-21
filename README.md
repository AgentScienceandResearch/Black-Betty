# 🎸 Black Betty - AI Distribution Hub

**Black Betty** is a centralized operations hub for distributing AI/LLM requests across your network of applications. It manages API keys, intelligently routes requests to appropriate LLMs and agents, and serves as a single access point for all your AI integrations.

## 🌟 Features

- **Centralized API Key Management**: Securely store and manage all your LLM API keys in one place
- **Intelligent Routing**: Automatically routes requests to the appropriate LLM based on keywords, intent, or explicit directives
- **Multi-Provider Support**: Works with OpenAI, Anthropic, Google AI, Cohere, and more
- **Agent-Specific Keys**: Support for different API keys for specific agents or use cases
- **RESTful API**: Clean HTTP endpoints for easy integration with any application
- **Railway Ready**: Configured for seamless deployment to Railway
- **Secure**: Environment-based secrets, authentication support, and CORS protection

## 📁 Project Structure

```
Black-Betty/
├── src/
│   ├── server.js           # Express server and API endpoints
│   ├── llm-router.js       # Intelligent routing logic
│   ├── llm-client.js       # LLM provider integrations
│   └── config-manager.js   # Configuration management
├── config/
│   └── llm-config.json     # Provider, model, and agent configurations
├── .env.example            # Environment variable template
├── .gitignore             # Git ignore rules (protects API keys)
├── package.json           # Dependencies and scripts
└── README.md             # This file
```

## 🚀 Quick Start

### 1. Clone and Install

```bash
cd Black-Betty
npm install
```

### 2. Configure Environment Variables

Copy the example environment file and add your API keys:

```bash
cp .env.example .env
```

Edit `.env` and add your actual API keys:

```env
PORT=3000
NODE_ENV=production

# Add your API keys
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
GOOGLE_API_KEY=...
COHERE_API_KEY=...

# Optional: Agent-specific keys
OPENAI_AGENT_ASSISTANT_KEY=sk-...

# Security
API_SECRET_KEY=your_secret_key_here
ALLOWED_ORIGINS=http://localhost:3000,https://yourdomain.com
```

### 3. Run the Server

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The server will start on `http://localhost:3000` (or your configured PORT).

## 📡 API Endpoints

### Health Check
```bash
GET /health
```

Returns server status and timestamp.

### Get Available Routes
```bash
GET /api/routes
```

Returns all available providers, agents, and models.

**Example Response:**
```json
{
  "success": true,
  "routes": {
    "openai": {
      "name": "OpenAI",
      "agents": ["default", "assistant"],
      "models": ["gpt-4", "gpt-4-turbo", "gpt-3.5-turbo"]
    },
    "anthropic": {
      "name": "Anthropic",
      "agents": ["default", "claude"],
      "models": ["claude-3-opus", "claude-3-sonnet", "claude-3-haiku"]
    }
  }
}
```

### Process Request (Main Endpoint)
```bash
POST /api/process
```

Send a directive to be routed to the appropriate LLM.

**Request Body:**
```json
{
  "prompt": "Write a Python function to calculate fibonacci numbers",
  "provider": "openai",
  "agent": "default",
  "model": "gpt-4",
  "temperature": 0.7,
  "maxTokens": 1000
}
```

**Minimal Request (auto-routing):**
```json
{
  "prompt": "Write a creative story about AI",
  "keywords": ["creative"]
}
```

**Response:**
```json
{
  "success": true,
  "routing": {
    "provider": "openai",
    "agent": "default",
    "model": "gpt-4"
  },
  "response": {
    "provider": "openai",
    "model": "gpt-4",
    "content": "Here's a Python function...",
    "usage": {
      "prompt_tokens": 15,
      "completion_tokens": 120,
      "total_tokens": 135
    }
  }
}
```

### Test Routing (No LLM Call)
```bash
POST /api/route-test
```

Test how a directive would be routed without making an actual LLM call.

**Request:**
```json
{
  "prompt": "Quick question about code",
  "keywords": ["fast"]
}
```

**Response:**
```json
{
  "success": true,
  "routing": {
    "provider": "openai",
    "agent": "default",
    "model": "gpt-3.5-turbo",
    "baseUrl": "https://api.openai.com/v1",
    "endpoint": "/chat/completions",
    "maxTokens": 4096,
    "supportsFunctions": true
  }
}
```

## 🧠 Routing Logic

Black Betty uses intelligent routing to select the best LLM for your request:

### 1. Explicit Routing
Specify exactly which provider/agent/model to use:
```json
{
  "prompt": "Your question",
  "provider": "anthropic",
  "agent": "claude",
  "model": "claude-3-opus"
}
```

### 2. Keyword-Based Routing
Use keywords to let Black Betty choose:
```json
{
  "prompt": "Your question",
  "keywords": ["creative"]  // Routes to Claude Opus
}
```

Available keywords (configurable in `config/llm-config.json`):
- `code` → OpenAI GPT-4
- `creative` → Anthropic Claude-3-Opus
- `fast` → OpenAI GPT-3.5-Turbo
- `analysis` → Google Gemini Pro
- `assistant` → OpenAI Assistant Agent

### 3. Intent Detection
Black Betty analyzes your prompt to detect intent:
- Code-related prompts → GPT-4
- Creative writing → Claude-3-Opus
- Quick questions → GPT-3.5-Turbo

## 🔧 Configuration

### Adding a New Provider

Edit `config/llm-config.json`:

```json
{
  "llms": {
    "newprovider": {
      "name": "New Provider",
      "baseUrl": "https://api.newprovider.com/v1",
      "models": {
        "model-name": {
          "endpoint": "/completions",
          "maxTokens": 4096,
          "supportsFunctions": false
        }
      },
      "agents": {
        "default": {
          "model": "model-name",
          "keyVar": "NEWPROVIDER_API_KEY"
        }
      }
    }
  }
}
```

Add the API key to your `.env`:
```env
NEWPROVIDER_API_KEY=your_key_here
```

### Adding Agent-Specific Keys

If you have different API keys for different use cases:

1. Add to `.env`:
```env
OPENAI_RESEARCH_KEY=sk-research-key-here
```

2. Update `config/llm-config.json`:
```json
{
  "llms": {
    "openai": {
      "agents": {
        "research": {
          "model": "gpt-4",
          "keyVar": "OPENAI_RESEARCH_KEY"
        }
      }
    }
  }
}
```

3. Use it:
```json
{
  "prompt": "Research question",
  "provider": "openai",
  "agent": "research"
}
```

## 🚂 Railway Deployment

### Option 1: Deploy via Railway CLI

1. Install Railway CLI:
```bash
npm install -g @railway/cli
```

2. Login to Railway:
```bash
railway login
```

3. Initialize and deploy:
```bash
cd Black-Betty
railway init
railway up
```

4. Add environment variables:
```bash
railway variables set OPENAI_API_KEY=sk-...
railway variables set ANTHROPIC_API_KEY=sk-ant-...
railway variables set API_SECRET_KEY=your_secret
```

### Option 2: Deploy via GitHub

1. Push your repo to GitHub:
```bash
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/yourusername/black-betty.git
git push -u origin main
```

2. In Railway dashboard:
   - Create new project
   - Connect to your GitHub repo
   - Railway will auto-detect Node.js
   - Add environment variables in Railway dashboard

### Environment Variables in Railway

Set these in Railway dashboard:
- `OPENAI_API_KEY`
- `ANTHROPIC_API_KEY`
- `GOOGLE_API_KEY`
- `COHERE_API_KEY`
- `API_SECRET_KEY` (for authentication)
- `ALLOWED_ORIGINS` (comma-separated list)
- `PORT` (Railway sets this automatically)

## 🔐 Security

### Authentication

Black Betty supports optional Bearer token authentication:

1. Set `API_SECRET_KEY` in your `.env`
2. Include in requests:
```bash
curl -X POST https://your-domain.com/api/process \
  -H "Authorization: Bearer your_secret_key" \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Hello"}'
```

### CORS

Configure allowed origins in `.env`:
```env
ALLOWED_ORIGINS=https://app1.com,https://app2.com
```

### API Keys

- Never commit `.env` to git
- Use Railway's environment variables for production
- Rotate keys regularly
- Use agent-specific keys for granular control

## 📝 Example Usage from Applications

### JavaScript/Node.js
```javascript
const response = await fetch('https://your-black-betty.railway.app/api/process', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer your_secret_key'
  },
  body: JSON.stringify({
    prompt: 'Explain quantum computing',
    keywords: ['analysis']
  })
});

const data = await response.json();
console.log(data.response.content);
```

### Python
```python
import requests

response = requests.post(
    'https://your-black-betty.railway.app/api/process',
    headers={
        'Content-Type': 'application/json',
        'Authorization': 'Bearer your_secret_key'
    },
    json={
        'prompt': 'Write a poem about mountains',
        'keywords': ['creative']
    }
)

data = response.json()
print(data['response']['content'])
```

### cURL
```bash
curl -X POST https://your-black-betty.railway.app/api/process \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your_secret_key" \
  -d '{
    "prompt": "Quick code review tips",
    "keywords": ["fast"]
  }'
```

## 🛠️ Development

### Running Tests
```bash
npm test
```

### Linting
Add your preferred linter to `package.json`.

### Adding New LLM Providers

1. Add provider config to `config/llm-config.json`
2. Add API integration method in `src/llm-client.js`
3. Test with `/api/route-test` endpoint

## 📊 Monitoring

Monitor your Black Betty instance:
- Check `/health` endpoint regularly
- Monitor Railway logs for errors
- Track API usage through provider dashboards

## 🤝 Contributing

This is your personal AI distribution hub. Customize it to fit your needs!

## 📄 License

MIT

---

**Black Betty - Whoa Black Betty, bam-ba-lam** 🎸
