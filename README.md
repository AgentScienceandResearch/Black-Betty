# 🎸 Black Betty - AI Distribution Hub

**Black Betty** is a centralized operations hub for distributing AI/LLM requests across your network of applications. Each application specifies which agent it wants to use, and Black Betty routes the request to the appropriate LLM with the correct API key.

## 🌟 Core Concept

**Agent-Based Workflow:**
1. **Application** sends a request with an `agent` identifier and a `prompt`
2. **Black Betty** maps the agent to the correct LLM provider and API key
3. **LLM** processes the request and returns a response
4. **Black Betty** sends the response back to the application

Each agent is tied to:
- A specific LLM provider (OpenAI, Anthropic, Google, etc.)
- A specific model (GPT-4, Claude-3-Opus, etc.)
- A dedicated API key (application-specific or generic)

## 📁 Project Structure

```
Black-Betty/
├── src/
│   ├── server.js           # Express server and API endpoints
│   ├── llm-router.js       # Agent-based routing logic
│   ├── llm-client.js       # LLM provider integrations
│   └── config-manager.js   # Configuration management
├── config/
│   └── llm-config.json     # Agent definitions with provider/model/key mappings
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

### 2. Configure Agent API Keys

Copy the example environment file and add your API keys:

```bash
cp .env.example .env
```

Edit `.env` and add your actual API keys for each agent:

```env
# Generic agent (default)
GENERIC_API_KEY=sk-...

# Application-specific agents
APP1_ASSISTANT_API_KEY=sk-...
APP2_CREATIVE_API_KEY=sk-ant-...
APP3_CODER_API_KEY=sk-...
ANALYSIS_AGENT_API_KEY=...
FAST_RESPONDER_API_KEY=sk-...

# Security
API_SECRET_KEY=your_secret_key_here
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

### Get All Available Agents
```bash
GET /api/agents
```

Returns all configured agents with their descriptions and configurations.

**Example Response:**
```json
{
  "success": true,
  "agents": [
    {
      "name": "generic",
      "description": "Default generic agent for general purpose requests",
      "provider": "openai",
      "model": "gpt-3.5-turbo"
    },
    {
      "name": "app1-assistant",
      "description": "Specialized assistant for Application 1",
      "provider": "openai",
      "model": "gpt-4"
    },
    {
      "name": "app2-creative",
      "description": "Creative writing agent for Application 2",
      "provider": "anthropic",
      "model": "claude-3-opus"
    }
  ]
}
```

### Get Specific Agent Info
```bash
GET /api/agents/:agentName
```

Get detailed information about a specific agent.

**Example:**
```bash
GET /api/agents/app1-assistant
```

**Response:**
```json
{
  "success": true,
  "agent": {
    "name": "app1-assistant",
    "description": "Specialized assistant for Application 1",
    "provider": {
      "name": "OpenAI",
      "type": "openai"
    },
    "model": {
      "name": "gpt-4",
      "maxTokens": 8192,
      "supportsFunctions": true
    },
    "temperature": 0.7,
    "apiKeyVar": "APP1_ASSISTANT_API_KEY"
  }
}
```

### Process Request (Main Endpoint)
```bash
POST /api/process
```

Send a request from your application with an agent identifier.

**Request Body:**
```json
{
  "agent": "app1-assistant",
  "prompt": "Explain quantum computing in simple terms"
}
```

**Or with chat messages:**
```json
{
  "agent": "app2-creative",
  "messages": [
    { "role": "user", "content": "Write a poem about AI" }
  ]
}
```

**Optional parameters:**
```json
{
  "agent": "app3-coder",
  "prompt": "Write a Python function to sort a list",
  "temperature": 0.3,
  "maxTokens": 1000
}
```

**Response:**
```json
{
  "success": true,
  "agent": "app1-assistant",
  "routing": {
    "provider": "openai",
    "model": "gpt-4"
  },
  "response": {
    "provider": "openai",
    "model": "gpt-4",
    "content": "Quantum computing is a type of computing that...",
    "usage": {
      "prompt_tokens": 15,
      "completion_tokens": 120,
      "total_tokens": 135
    }
  }
}
```

**If no agent is specified, the default agent (`generic`) is used:**
```json
{
  "prompt": "What is the weather like?"
}
```

### Test Routing (No LLM Call)
```bash
POST /api/route-test
```

Test how a request would be routed without making an actual LLM call.

**Request:**
```json
{
  "agent": "fast-responder",
  "prompt": "Test routing"
}
```

**Response:**
```json
{
  "success": true,
  "agent": "fast-responder",
  "routing": {
    "provider": "openai",
    "model": "gpt-3.5-turbo",
    "baseUrl": "https://api.openai.com/v1",
    "endpoint": "/chat/completions",
    "maxTokens": 4096,
    "supportsFunctions": true,
    "temperature": 0.7,
    "apiKeyVar": "FAST_RESPONDER_API_KEY"
  }
}
```

## 🔧 Configuration

### Agent Configuration

Agents are defined in `config/llm-config.json`:

```json
{
  "agents": {
    "your-agent-name": {
      "description": "Description of what this agent does",
      "provider": "openai",
      "model": "gpt-4",
      "apiKeyVar": "YOUR_AGENT_API_KEY",
      "temperature": 0.7
    }
  }
}
```

**Agent Properties:**
- `description`: Human-readable description of the agent's purpose
- `provider`: LLM provider (`openai`, `anthropic`, `google`, `cohere`)
- `model`: Specific model to use (must exist in the provider's models list)
- `apiKeyVar`: Environment variable name containing the API key
- `temperature`: Default temperature for this agent (0.0 - 1.0)

### Adding a New Agent

**Step 1:** Add agent to `config/llm-config.json`:
```json
{
  "agents": {
    "myapp-chatbot": {
      "description": "Customer service chatbot for MyApp",
      "provider": "openai",
      "model": "gpt-4",
      "apiKeyVar": "MYAPP_CHATBOT_API_KEY",
      "temperature": 0.8
    }
  }
}
```

**Step 2:** Add API key to `.env`:
```env
MYAPP_CHATBOT_API_KEY=sk-your-key-here
```

**Step 3:** Use it from your application:
```javascript
const response = await fetch('https://your-server/api/process', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    agent: 'myapp-chatbot',
    prompt: 'How can I help you today?'
  })
});
```

### Pre-configured Agents

Black Betty comes with these example agents:

| Agent | Provider | Model | Use Case |
|-------|----------|-------|----------|
| `generic` | OpenAI | gpt-3.5-turbo | Default/general purpose |
| `app1-assistant` | OpenAI | gpt-4 | Application 1 assistant |
| `app2-creative` | Anthropic | claude-3-opus | Creative writing |
| `app3-coder` | OpenAI | gpt-4-turbo | Code generation |
| `analysis-agent` | Google | gemini-pro | Data analysis |
| `fast-responder` | OpenAI | gpt-3.5-turbo | Quick responses |

Customize these or add your own in the config file.

### Adding a New LLM Provider

To add a new provider, edit `config/llm-config.json`:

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
      }
    }
  }
}
```

Then update `src/llm-client.js` to add the integration logic.

## 🚂 Railway Deployment

### Deploy to Railway

1. **Push to GitHub:**
```bash
git add .
git commit -m "Configure Black Betty for my applications"
git push origin main
```

2. **In Railway Dashboard:**
   - Create new project
   - Connect to your GitHub repository
   - Railway will auto-detect Node.js

3. **Add Environment Variables in Railway:**
   - `GENERIC_API_KEY`
   - `APP1_ASSISTANT_API_KEY`
   - `APP2_CREATIVE_API_KEY`
   - (etc. for all your agents)
   - `API_SECRET_KEY`
   - `ALLOWED_ORIGINS`

4. **Deploy:**
   - Railway deploys automatically on push

### Railway Environment Variables

In the Railway dashboard, add each API key from your `.env` file as environment variables. Railway will automatically set `PORT`.

## 🔐 Security

### Authentication

Set `API_SECRET_KEY` in your `.env` to enable authentication:

```bash
curl -X POST https://your-server/api/process \
  -H "Authorization: Bearer your_secret_key" \
  -H "Content-Type: application/json" \
  -d '{"agent": "generic", "prompt": "Hello"}'
```

### CORS

Configure allowed origins:
```env
ALLOWED_ORIGINS=https://app1.com,https://app2.com,https://app3.com
```

### API Key Management

- **Never** commit `.env` to git (already in `.gitignore`)
- Use Railway environment variables for production
- Use different API keys for each agent/application for granular control
- Rotate keys regularly
- Monitor usage through provider dashboards

## 📝 Example Usage from Applications

### JavaScript/Node.js Application
```javascript
class BlackBettyClient {
  constructor(baseUrl, apiSecret) {
    this.baseUrl = baseUrl;
    this.apiSecret = apiSecret;
  }

  async sendRequest(agent, prompt, options = {}) {
    const response = await fetch(`${this.baseUrl}/api/process`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiSecret}`
      },
      body: JSON.stringify({
        agent,
        prompt,
        ...options
      })
    });

    const data = await response.json();
    if (!data.success) {
      throw new Error(data.error);
    }
    
    return data.response.content;
  }
}

// Usage in your app
const client = new BlackBettyClient(
  'https://your-black-betty.railway.app',
  'your_secret_key'
);

// Use your app-specific agent
const answer = await client.sendRequest(
  'app1-assistant',
  'What are the best practices for React hooks?'
);
console.log(answer);
```

### Python Application
```python
import requests

class BlackBettyClient:
    def __init__(self, base_url, api_secret):
        self.base_url = base_url
        self.headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {api_secret}'
        }
    
    def send_request(self, agent, prompt, **options):
        response = requests.post(
            f'{self.base_url}/api/process',
            headers=self.headers,
            json={
                'agent': agent,
                'prompt': prompt,
                **options
            }
        )
        data = response.json()
        if not data['success']:
            raise Exception(data['error'])
        
        return data['response']['content']

# Usage in your app
client = BlackBettyClient(
    'https://your-black-betty.railway.app',
    'your_secret_key'
)

# Use your app-specific agent
answer = client.send_request(
    'app2-creative',
    'Write a tagline for an eco-friendly product'
)
print(answer)
```

### cURL
```bash
curl -X POST https://your-black-betty.railway.app/api/process \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your_secret_key" \
  -d '{
    "agent": "app3-coder",
    "prompt": "Write a function to validate email addresses"
  }'
```

## 🎯 Workflow Example

**Scenario:** You have 3 applications that need AI capabilities:

1. **E-commerce App** - Needs product descriptions
2. **Code Editor** - Needs code completion
3. **Content Platform** - Needs article writing

**Setup:**

1. Create agents in `config/llm-config.json`:
```json
{
  "agents": {
    "ecommerce-writer": {
      "description": "Product description generator",
      "provider": "anthropic",
      "model": "claude-3-opus",
      "apiKeyVar": "ECOMMERCE_WRITER_API_KEY",
      "temperature": 0.8
    },
    "code-completer": {
      "description": "Code completion assistant",
      "provider": "openai",
      "model": "gpt-4-turbo",
      "apiKeyVar": "CODE_COMPLETER_API_KEY",
      "temperature": 0.3
    },
    "article-writer": {
      "description": "Article and blog post writer",
      "provider": "anthropic",
      "model": "claude-3-sonnet",
      "apiKeyVar": "ARTICLE_WRITER_API_KEY",
      "temperature": 0.7
    }
  }
}
```

2. Add API keys to Railway environment variables

3. Each app calls Black Betty:

```javascript
// E-commerce App
const description = await blackBetty.sendRequest(
  'ecommerce-writer',
  'Write a product description for: Bamboo Cutting Board'
);

// Code Editor
const completion = await blackBetty.sendRequest(
  'code-completer',
  'Complete this function: def calculate_tax(amount, rate):'
);

// Content Platform
const article = await blackBetty.sendRequest(
  'article-writer',
  'Write an article about sustainable fashion trends in 2026'
);
```

Each request automatically uses the correct API key and LLM!

## 🛠️ Development

### Project Commands
```bash
npm start          # Start production server
npm run dev        # Start development server with auto-reload
npm test           # Run tests (configure as needed)
```

### Monitoring
- Check `/health` endpoint for uptime
- Monitor Railway logs for request tracking
- Review provider dashboards for API usage
- Look for log entries: `[timestamp] Request from agent 'agent-name' → provider/model`

## 📊 Cost Management

With agent-specific API keys, you can:
- Track costs per application
- Use cheaper models for less critical tasks
- Assign billing to specific projects
- Set rate limits per agent through provider dashboards

## 🤝 Support & Customization

Black Betty is your personal AI distribution hub. Customize it to fit your specific needs:
- Add new agents for new applications
- Integrate additional LLM providers
- Modify routing logic
- Add request logging or analytics
- Implement rate limiting per agent

## 📄 License

MIT

---

**Black Betty - Whoa Black Betty, bam-ba-lam** 🎸  
*Centralized AI distribution for your application network*
