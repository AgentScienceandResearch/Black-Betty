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

// Get available routes (providers, agents, models)
app.get('/api/routes', authenticate, (req, res) => {
  try {
    const routes = router.getAvailableRoutes();
    res.json({ success: true, routes });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// Main endpoint: Process directive and route to LLM
app.post('/api/process', authenticate, async (req, res) => {
  try {
    const directive = req.body;
    
    // Validate request
    if (!directive.prompt && !directive.messages) {
      return res.status(400).json({ 
        success: false, 
        error: 'Missing required field: prompt or messages' 
      });
    }

    // Route the request
    const routeConfig = router.route(directive);
    console.log(`Routing to: ${routeConfig.provider}/${routeConfig.agent}/${routeConfig.model}`);

    // Create client and send request
    const client = new LLMClient(routeConfig);
    const response = await client.send(directive);

    res.json({ 
      success: true, 
      routing: {
        provider: routeConfig.provider,
        agent: routeConfig.agent,
        model: routeConfig.model
      },
      response 
    });

  } catch (error) {
    console.error('Error processing request:', error);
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
    const directive = req.body;
    const routeConfig = router.route(directive);
    
    res.json({ 
      success: true,
      routing: {
        provider: routeConfig.provider,
        agent: routeConfig.agent,
        model: routeConfig.model,
        baseUrl: routeConfig.baseUrl,
        endpoint: routeConfig.endpoint,
        maxTokens: routeConfig.maxTokens,
        supportsFunctions: routeConfig.supportsFunctions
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
