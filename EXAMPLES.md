# Black Betty - Integration Examples

This guide shows how to integrate Black Betty into different types of applications.

## Example 1: E-commerce Product Description Generator

**Agent Configuration:**
```json
{
  "agents": {
    "ecommerce-product-writer": {
      "description": "Generates SEO-optimized product descriptions",
      "provider": "anthropic",
      "model": "claude-3-opus",
      "apiKeyVar": "ECOMMERCE_PRODUCT_WRITER_API_KEY",
      "temperature": 0.8
    }
  }
}
```

**Application Code (Node.js):**
```javascript
class ProductDescriptionService {
  constructor(blackBettyUrl, apiSecret) {
    this.blackBettyUrl = blackBettyUrl;
    this.apiSecret = apiSecret;
  }

  async generateDescription(productName, features, category) {
    const prompt = `Generate an SEO-optimized product description for:
Product: ${productName}
Category: ${category}
Key Features: ${features.join(', ')}

Requirements:
- Engaging and persuasive
- Include key features naturally
- 150-200 words
- SEO-friendly`;

    const response = await fetch(`${this.blackBettyUrl}/api/process`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiSecret}`
      },
      body: JSON.stringify({
        agent: 'ecommerce-product-writer',
        prompt: prompt
      })
    });

    const data = await response.json();
    return data.response.content;
  }
}

// Usage
const service = new ProductDescriptionService(
  'https://black-betty.railway.app',
  process.env.BLACK_BETTY_SECRET
);

const description = await service.generateDescription(
  'Eco-Friendly Bamboo Cutting Board',
  ['Sustainable bamboo', 'Large 18x12 inches', 'Juice groove', 'Easy to clean'],
  'Kitchen & Dining'
);

console.log(description);
```

## Example 2: Code Editor with AI Autocomplete

**Agent Configuration:**
```json
{
  "agents": {
    "code-autocomplete": {
      "description": "Code completion and suggestions",
      "provider": "openai",
      "model": "gpt-4-turbo",
      "apiKeyVar": "CODE_AUTOCOMPLETE_API_KEY",
      "temperature": 0.2
    },
    "code-explainer": {
      "description": "Explains code snippets",
      "provider": "openai",
      "model": "gpt-4",
      "apiKeyVar": "CODE_EXPLAINER_API_KEY",
      "temperature": 0.5
    }
  }
}
```

**Application Code (JavaScript):**
```javascript
class CodeAssistant {
  constructor(blackBettyUrl, apiSecret) {
    this.blackBettyUrl = blackBettyUrl;
    this.apiSecret = apiSecret;
  }

  async autocomplete(codeContext, language) {
    const response = await fetch(`${this.blackBettyUrl}/api/process`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiSecret}`
      },
      body: JSON.stringify({
        agent: 'code-autocomplete',
        prompt: `Complete the following ${language} code:\n\n${codeContext}`,
        temperature: 0.2,
        maxTokens: 500
      })
    });

    const data = await response.json();
    return data.response.content;
  }

  async explainCode(code, language) {
    const response = await fetch(`${this.blackBettyUrl}/api/process`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiSecret}`
      },
      body: JSON.stringify({
        agent: 'code-explainer',
        prompt: `Explain this ${language} code:\n\n${code}`
      })
    });

    const data = await response.json();
    return data.response.content;
  }
}

// Usage
const assistant = new CodeAssistant(
  'https://black-betty.railway.app',
  process.env.BLACK_BETTY_SECRET
);

// Autocomplete
const completion = await assistant.autocomplete(
  'function calculateTax(amount, rate) {\n  // TODO:',
  'JavaScript'
);

// Explain code
const explanation = await assistant.explainCode(
  'const result = arr.reduce((acc, val) => acc + val, 0);',
  'JavaScript'
);
```

## Example 3: Multi-Agent Customer Support System

**Agent Configuration:**
```json
{
  "agents": {
    "support-triage": {
      "description": "Triages customer support requests",
      "provider": "openai",
      "model": "gpt-3.5-turbo",
      "apiKeyVar": "SUPPORT_TRIAGE_API_KEY",
      "temperature": 0.3
    },
    "support-technical": {
      "description": "Handles technical support questions",
      "provider": "openai",
      "model": "gpt-4",
      "apiKeyVar": "SUPPORT_TECHNICAL_API_KEY",
      "temperature": 0.5
    },
    "support-friendly": {
      "description": "Handles general customer inquiries",
      "provider": "anthropic",
      "model": "claude-3-sonnet",
      "apiKeyVar": "SUPPORT_FRIENDLY_API_KEY",
      "temperature": 0.7
    }
  }
}
```

**Application Code (Python):**
```python
import requests

class CustomerSupportAI:
    def __init__(self, black_betty_url, api_secret):
        self.black_betty_url = black_betty_url
        self.headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {api_secret}'
        }
    
    def triage_request(self, customer_message):
        """Determine the type of support needed"""
        response = requests.post(
            f'{self.black_betty_url}/api/process',
            headers=self.headers,
            json={
                'agent': 'support-triage',
                'prompt': f'''Categorize this support request as either "technical" or "general":
                
Customer message: {customer_message}

Respond with only one word: "technical" or "general"'''
            }
        )
        data = response.json()
        return data['response']['content'].strip().lower()
    
    def handle_technical(self, issue):
        """Handle technical support questions"""
        response = requests.post(
            f'{self.black_betty_url}/api/process',
            headers=self.headers,
            json={
                'agent': 'support-technical',
                'prompt': f'Provide technical support for: {issue}'
            }
        )
        return response.json()['response']['content']
    
    def handle_general(self, question):
        """Handle general customer service questions"""
        response = requests.post(
            f'{self.black_betty_url}/api/process',
            headers=self.headers,
            json={
                'agent': 'support-friendly',
                'prompt': f'Provide friendly customer support for: {question}'
            }
        )
        return response.json()['response']['content']
    
    def process_support_request(self, customer_message):
        """Main workflow: triage and route to appropriate agent"""
        category = self.triage_request(customer_message)
        
        if category == 'technical':
            return self.handle_technical(customer_message)
        else:
            return self.handle_general(customer_message)

# Usage
support = CustomerSupportAI(
    'https://black-betty.railway.app',
    os.environ['BLACK_BETTY_SECRET']
)

customer_msg = "My app keeps crashing when I click the export button"
response = support.process_support_request(customer_msg)
print(response)
```

## Example 4: Content Management System with Multiple Writers

**Agent Configuration:**
```json
{
  "agents": {
    "cms-blog-writer": {
      "description": "Writes blog posts",
      "provider": "anthropic",
      "model": "claude-3-opus",
      "apiKeyVar": "CMS_BLOG_WRITER_API_KEY",
      "temperature": 0.8
    },
    "cms-social-media": {
      "description": "Creates social media posts",
      "provider": "openai",
      "model": "gpt-4",
      "apiKeyVar": "CMS_SOCIAL_MEDIA_API_KEY",
      "temperature": 0.9
    },
    "cms-seo-optimizer": {
      "description": "Optimizes content for SEO",
      "provider": "openai",
      "model": "gpt-4",
      "apiKeyVar": "CMS_SEO_OPTIMIZER_API_KEY",
      "temperature": 0.3
    }
  }
}
```

**Application Code (Node.js):**
```javascript
class ContentManagementAI {
  constructor(blackBettyUrl, apiSecret) {
    this.baseUrl = blackBettyUrl;
    this.apiSecret = apiSecret;
  }

  async callAgent(agent, prompt) {
    const response = await fetch(`${this.baseUrl}/api/process`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiSecret}`
      },
      body: JSON.stringify({ agent, prompt })
    });

    const data = await response.json();
    return data.response.content;
  }

  async createBlogPost(topic, keywords, tone = 'professional') {
    const prompt = `Write a comprehensive blog post about "${topic}".
    
Requirements:
- Tone: ${tone}
- Target keywords: ${keywords.join(', ')}
- Length: 800-1000 words
- Include introduction, main points, and conclusion
- Engaging and informative`;

    return await this.callAgent('cms-blog-writer', prompt);
  }

  async createSocialPosts(blogTitle, blogSummary) {
    const prompt = `Create 3 social media posts to promote this blog:
    
Title: ${blogTitle}
Summary: ${blogSummary}

Create posts for:
1. Twitter (280 characters)
2. LinkedIn (professional tone, 150 words)
3. Instagram caption (engaging, with hashtags)`;

    return await this.callAgent('cms-social-media', prompt);
  }

  async optimizeForSEO(content, targetKeywords) {
    const prompt = `Optimize this content for SEO with target keywords: ${targetKeywords.join(', ')}
    
Content:
${content}

Provide:
1. Optimized title (60 chars)
2. Meta description (155 chars)
3. Suggested headings (H2, H3)
4. Keyword placement recommendations`;

    return await this.callAgent('cms-seo-optimizer', prompt);
  }

  async fullContentWorkflow(topic, keywords) {
    // Step 1: Create blog post
    console.log('Creating blog post...');
    const blogPost = await this.createBlogPost(topic, keywords);

    // Step 2: Optimize for SEO
    console.log('Optimizing for SEO...');
    const seoOptimization = await this.optimizeForSEO(blogPost, keywords);

    // Step 3: Create social media posts
    console.log('Creating social media posts...');
    const socialPosts = await this.createSocialPosts(
      topic,
      blogPost.substring(0, 200) + '...'
    );

    return {
      blogPost,
      seoOptimization,
      socialPosts
    };
  }
}

// Usage
const cms = new ContentManagementAI(
  'https://black-betty.railway.app',
  process.env.BLACK_BETTY_SECRET
);

const content = await cms.fullContentWorkflow(
  'The Future of Sustainable Technology',
  ['sustainable tech', 'green innovation', 'eco-friendly']
);

console.log('Blog Post:', content.blogPost);
console.log('SEO:', content.seoOptimization);
console.log('Social:', content.socialPosts);
```

## Example 5: Data Analysis Platform

**Agent Configuration:**
```json
{
  "agents": {
    "data-analyst": {
      "description": "Analyzes data and provides insights",
      "provider": "google",
      "model": "gemini-pro",
      "apiKeyVar": "DATA_ANALYST_API_KEY",
      "temperature": 0.3
    },
    "data-viz-recommender": {
      "description": "Recommends data visualizations",
      "provider": "openai",
      "model": "gpt-4",
      "apiKeyVar": "DATA_VIZ_API_KEY",
      "temperature": 0.5
    }
  }
}
```

**Application Code (Python):**
```python
import requests
import json

class DataAnalysisPlatform:
    def __init__(self, black_betty_url, api_secret):
        self.base_url = black_betty_url
        self.headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {api_secret}'
        }
    
    def analyze_dataset(self, data_summary, analysis_type='general'):
        """Analyze a dataset and provide insights"""
        prompt = f'''Analyze this dataset and provide {analysis_type} insights:

{data_summary}

Provide:
1. Key patterns and trends
2. Anomalies or outliers
3. Actionable recommendations
4. Statistical significance (if applicable)'''

        response = requests.post(
            f'{self.base_url}/api/process',
            headers=self.headers,
            json={
                'agent': 'data-analyst',
                'prompt': prompt
            }
        )
        return response.json()['response']['content']
    
    def recommend_visualizations(self, data_description, goal):
        """Get visualization recommendations"""
        prompt = f'''Recommend the best data visualizations for:

Data: {data_description}
Goal: {goal}

For each recommendation, provide:
1. Chart type
2. Axes/dimensions
3. Why it's effective for this data
4. Any preprocessing needed'''

        response = requests.post(
            f'{self.base_url}/api/process',
            headers=self.headers,
            json={
                'agent': 'data-viz-recommender',
                'prompt': prompt
            }
        )
        return response.json()['response']['content']

# Usage
platform = DataAnalysisPlatform(
    'https://black-betty.railway.app',
    os.environ['BLACK_BETTY_SECRET']
)

# Analyze sales data
analysis = platform.analyze_dataset(
    '''Sales data from Q4 2025:
    - Total sales: $1.2M (up 15% from Q3)
    - Top product category: Electronics (45% of sales)
    - Geographic distribution: 60% North America, 25% Europe, 15% Asia
    - Customer retention: 78%
    - Average order value: $185''',
    analysis_type='sales performance'
)

# Get visualization recommendations
viz_recommendations = platform.recommend_visualizations(
    'Quarterly sales data with product categories and regions',
    'Show trends and compare performance across regions'
)

print("Analysis:", analysis)
print("\nVisualization Recommendations:", viz_recommendations)
```

## Example 6: Batch Processing Multiple Requests

**Application Code (Node.js with Async/Await):**
```javascript
class BlackBettyBatchProcessor {
  constructor(baseUrl, apiSecret) {
    this.baseUrl = baseUrl;
    this.apiSecret = apiSecret;
  }

  async processRequest(agent, prompt) {
    const response = await fetch(`${this.baseUrl}/api/process`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiSecret}`
      },
      body: JSON.stringify({ agent, prompt })
    });

    const data = await response.json();
    return {
      agent,
      prompt: prompt.substring(0, 50) + '...',
      response: data.response.content,
      tokens: data.response.usage
    };
  }

  async processBatch(requests) {
    // Process all requests in parallel
    const promises = requests.map(req => 
      this.processRequest(req.agent, req.prompt)
    );

    const results = await Promise.all(promises);
    return results;
  }
}

// Usage
const processor = new BlackBettyBatchProcessor(
  'https://black-betty.railway.app',
  process.env.BLACK_BETTY_SECRET
);

const batchRequests = [
  {
    agent: 'app1-assistant',
    prompt: 'Summarize the benefits of cloud computing'
  },
  {
    agent: 'app2-creative',
    prompt: 'Write a haiku about technology'
  },
  {
    agent: 'app3-coder',
    prompt: 'Write a function to validate passwords'
  }
];

const results = await processor.processBatch(batchRequests);

results.forEach((result, index) => {
  console.log(`\n=== Result ${index + 1} ===`);
  console.log(`Agent: ${result.agent}`);
  console.log(`Prompt: ${result.prompt}`);
  console.log(`Response: ${result.response}`);
  console.log(`Tokens: ${JSON.stringify(result.tokens)}`);
});
```

## Common Patterns

### Pattern 1: Agent Selection Based on User Input
```javascript
function selectAgent(userIntent) {
  const agentMap = {
    'code_help': 'app3-coder',
    'creative_writing': 'app2-creative',
    'data_analysis': 'analysis-agent',
    'quick_answer': 'fast-responder',
    'default': 'generic'
  };

  return agentMap[userIntent] || agentMap['default'];
}

const agent = selectAgent(detectedIntent);
const response = await blackBetty.process(agent, userPrompt);
```

### Pattern 2: Fallback Agents
```javascript
async function processWithFallback(primaryAgent, fallbackAgent, prompt) {
  try {
    return await blackBetty.process(primaryAgent, prompt);
  } catch (error) {
    console.log(`Primary agent failed, using fallback: ${fallbackAgent}`);
    return await blackBetty.process(fallbackAgent, prompt);
  }
}
```

### Pattern 3: Response Caching
```javascript
class CachedBlackBettyClient {
  constructor(baseUrl, apiSecret) {
    this.client = new BlackBettyClient(baseUrl, apiSecret);
    this.cache = new Map();
  }

  getCacheKey(agent, prompt) {
    return `${agent}:${prompt}`;
  }

  async sendRequest(agent, prompt) {
    const key = this.getCacheKey(agent, prompt);
    
    if (this.cache.has(key)) {
      console.log('Cache hit!');
      return this.cache.get(key);
    }

    const response = await this.client.sendRequest(agent, prompt);
    this.cache.set(key, response);
    return response;
  }
}
```

These examples demonstrate the flexibility of Black Betty's agent-based architecture for various application types and use cases.
