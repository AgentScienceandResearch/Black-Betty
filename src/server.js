import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import LLMRouter from './llm-router.js';
import LLMClient from './llm-client.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || '*'
}));
app.use(express.json());

// Initialize router
const router = new LLMRouter();

// Authentication middleware (optional)
const authenticate = (req, res, next) => {
  const apiSecret = process.env.API_SECRET_KEY;
  
  if (!apiSecret) {
    // If no secret is set, skip authentication
    return next();
  }

  const authHeader = req.headers['authorization'];
  if (!authHeader || authHeader !== `Bearer ${apiSecret}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  next();
};

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy',
    service: 'Black Betty AI Distribution Hub',
    timestamp: new Date().toISOString()
  });
});

// Get available agents
app.get('/api/agents', authenticate, (req, res) => {
  try {
    const agents = router.getAvailableAgents();
    res.json({ success: true, agents });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Get specific agent information
app.get('/api/agents/:agentName', authenticate, (req, res) => {
  try {
    const agentInfo = router.getAgentInfo(req.params.agentName);
    res.json({ success: true, agent: agentInfo });
  } catch (error) {
    res.status(404).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Main endpoint: Process request from application with specified agent
app.post('/api/process', authenticate, async (req, res) => {
  try {
    const request = req.body;
    
    // Validate request
    if (!request.prompt && !request.messages) {
      return res.status(400).json({ 
        success: false, 
        error: 'Missing required field: prompt or messages' 
      });
    }

    // Route the request to the appropriate agent
    const routeConfig = router.route(request);
    console.log(`[${new Date().toISOString()}] Request from agent '${routeConfig.agent}' → ${routeConfig.provider}/${routeConfig.model}`);

    // Create client and send request
    const client = new LLMClient(routeConfig);
    const response = await client.send(request);

    res.json({ 
      success: true, 
      agent: routeConfig.agent,
      routing: {
        provider: routeConfig.provider,
        model: routeConfig.model
      },
      response 
    });

  } catch (error) {
    console.error('[ERROR]', error.message);
    res.status(500).json({ 
      success: false, 
      error: error.message,
      details: error.response?.data || null
    });
  }
});

// Endpoint for testing routing without making an actual LLM call
app.post('/api/route-test', authenticate, (req, res) => {
  try {
    const request = req.body;
    const routeConfig = router.route(request);
    
    res.json({ 
      success: true,
      agent: routeConfig.agent,
      routing: {
        provider: routeConfig.provider,
        model: routeConfig.model,
        baseUrl: routeConfig.baseUrl,
        endpoint: routeConfig.endpoint,
        maxTokens: routeConfig.maxTokens,
        supportsFunctions: routeConfig.supportsFunctions,
        temperature: routeConfig.temperature,
        apiKeyVar: router.getAgentInfo(routeConfig.agent).apiKeyVar
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ 
    success: false, 
    error: 'Internal server error' 
  });
});

// Start server
app.listen(PORT, () => {
  console.log('='.repeat(50));
  console.log('🎸 Black Betty AI Distribution Hub');
  console.log('='.repeat(50));
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log('='.repeat(50));
});

export default app;
