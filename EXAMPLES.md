# Example: Using Black Betty from different applications

## Example 1: Chat Application Integration

```javascript
// chatbot.js
class AIChat {
  constructor(blackBettyUrl, apiKey) {
    this.baseUrl = blackBettyUrl;
    this.apiKey = apiKey;
  }

  async sendMessage(userMessage, context = 'general') {
    // Route based on context
    const keywords = {
      'coding': ['code'],
      'creative': ['creative'],
      'quick': ['fast']
    };

    const response = await fetch(`${this.baseUrl}/api/process`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        prompt: userMessage,
        keywords: keywords[context] || []
      })
    });

    const data = await response.json();
    return data.response.content;
  }
}

// Usage
const chat = new AIChat('https://your-black-betty.railway.app', 'your_secret');
const reply = await chat.sendMessage('How do I sort an array?', 'coding');
console.log(reply);
```

## Example 2: Python Data Analysis Tool

```python
# data_analyzer.py
import requests

class DataAnalyzer:
    def __init__(self, black_betty_url, api_key):
        self.base_url = black_betty_url
        self.api_key = api_key
        self.headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {api_key}'
        }
    
    def analyze_dataset(self, data_description):
        """Use AI to analyze data patterns"""
        response = requests.post(
            f'{self.base_url}/api/process',
            headers=self.headers,
            json={
                'prompt': f'Analyze this dataset: {data_description}',
                'keywords': ['analysis'],
                'maxTokens': 2000
            }
        )
        return response.json()['response']['content']
    
    def generate_code(self, task):
        """Generate data processing code"""
        response = requests.post(
            f'{self.base_url}/api/process',
            headers=self.headers,
            json={
                'prompt': f'Write Python code to: {task}',
                'provider': 'openai',
                'model': 'gpt-4',
                'temperature': 0.3
            }
        )
        return response.json()['response']['content']

# Usage
analyzer = DataAnalyzer('https://your-black-betty.railway.app', 'your_secret')
insights = analyzer.analyze_dataset('Sales data from Q4 2025')
print(insights)
```

## Example 3: Content Creation Platform

```javascript
// contentCreator.js
class ContentCreator {
  constructor(blackBettyUrl, apiKey) {
    this.baseUrl = blackBettyUrl;
    this.apiKey = apiKey;
  }

  async createBlogPost(topic, tone = 'professional') {
    const tonePrompts = {
      professional: 'Write a professional blog post about',
      casual: 'Write a casual, friendly blog post about',
      creative: 'Write a creative and engaging story about'
    };

    const response = await fetch(`${this.baseUrl}/api/process`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        prompt: `${tonePrompts[tone]} ${topic}`,
        provider: 'anthropic',
        model: 'claude-3-opus',
        maxTokens: 3000,
        temperature: 0.8
      })
    });

    const data = await response.json();
    return {
      content: data.response.content,
      provider: data.routing.provider,
      model: data.routing.model,
      tokens: data.response.usage
    };
  }

  async generateIdeas(count, category) {
    const response = await fetch(`${this.baseUrl}/api/process`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        prompt: `Generate ${count} creative ideas for ${category} content`,
        keywords: ['creative'],
        temperature: 0.9
      })
    });

    const data = await response.json();
    return data.response.content;
  }
}

// Usage
const creator = new ContentCreator('https://your-black-betty.railway.app', 'your_secret');
const post = await creator.createBlogPost('AI in Healthcare', 'professional');
console.log(post.content);
```

## Example 4: Code Review Assistant

```python
# code_reviewer.py
import requests

class CodeReviewer:
    def __init__(self, black_betty_url, api_key):
        self.base_url = black_betty_url
        self.headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {api_key}'
        }
    
    def review_code(self, code, language):
        """Get AI code review"""
        response = requests.post(
            f'{self.base_url}/api/process',
            headers=self.headers,
            json={
                'prompt': f'Review this {language} code and suggest improvements:\n\n{code}',
                'provider': 'openai',
                'model': 'gpt-4',
                'temperature': 0.3
            }
        )
        return response.json()['response']['content']
    
    def explain_code(self, code):
        """Get code explanation"""
        response = requests.post(
            f'{self.base_url}/api/process',
            headers=self.headers,
            json={
                'prompt': f'Explain what this code does:\n\n{code}',
                'keywords': ['code'],
                'temperature': 0.5
            }
        )
        return response.json()['response']['content']
    
    def suggest_tests(self, function_code):
        """Generate test cases"""
        response = requests.post(
            f'{self.base_url}/api/process',
            headers=self.headers,
            json={
                'prompt': f'Write comprehensive test cases for:\n\n{function_code}',
                'provider': 'openai',
                'agent': 'default',
                'maxTokens': 2000
            }
        )
        return response.json()['response']['content']

# Usage
reviewer = CodeReviewer('https://your-black-betty.railway.app', 'your_secret')
review = reviewer.review_code('def add(a, b): return a + b', 'Python')
print(review)
```

## Example 5: Multi-Agent Workflow

```javascript
// multiAgentSystem.js
class MultiAgentSystem {
  constructor(blackBettyUrl, apiKey) {
    this.baseUrl = blackBettyUrl;
    this.apiKey = apiKey;
  }

  async processWithMultipleAgents(task) {
    // Step 1: Use fast agent for quick brainstorming
    const ideas = await this.callAgent({
      prompt: `Brainstorm approaches for: ${task}`,
      keywords: ['fast']
    });

    // Step 2: Use code agent for implementation
    const implementation = await this.callAgent({
      prompt: `Implement the best approach for: ${task}\nIdeas: ${ideas}`,
      provider: 'openai',
      model: 'gpt-4'
    });

    // Step 3: Use creative agent for documentation
    const documentation = await this.callAgent({
      prompt: `Write clear documentation for: ${implementation}`,
      keywords: ['creative']
    });

    return {
      ideas,
      implementation,
      documentation
    };
  }

  async callAgent(config) {
    const response = await fetch(`${this.baseUrl}/api/process`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`
      },
      body: JSON.stringify(config)
    });

    const data = await response.json();
    return data.response.content;
  }
}

// Usage
const system = new MultiAgentSystem('https://your-black-betty.railway.app', 'your_secret');
const result = await system.processWithMultipleAgents('Build a todo list app');
console.log(result);
```

## Example 6: Batch Processing

```python
# batch_processor.py
import requests
import asyncio
import aiohttp

class BatchProcessor:
    def __init__(self, black_betty_url, api_key):
        self.base_url = black_betty_url
        self.api_key = api_key
        self.headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {api_key}'
        }
    
    async def process_batch(self, prompts, provider='openai'):
        """Process multiple prompts concurrently"""
        async with aiohttp.ClientSession() as session:
            tasks = [
                self._process_single(session, prompt, provider)
                for prompt in prompts
            ]
            results = await asyncio.gather(*tasks)
            return results
    
    async def _process_single(self, session, prompt, provider):
        async with session.post(
            f'{self.base_url}/api/process',
            headers=self.headers,
            json={
                'prompt': prompt,
                'provider': provider,
                'temperature': 0.7
            }
        ) as response:
            data = await response.json()
            return {
                'prompt': prompt,
                'response': data['response']['content'],
                'model': data['routing']['model']
            }

# Usage
async def main():
    processor = BatchProcessor('https://your-black-betty.railway.app', 'your_secret')
    
    prompts = [
        'Explain quantum computing',
        'Write a haiku about AI',
        'What is recursion?'
    ]
    
    results = await processor.process_batch(prompts)
    for result in results:
        print(f"Q: {result['prompt']}")
        print(f"A: {result['response']}\n")

asyncio.run(main())
```
