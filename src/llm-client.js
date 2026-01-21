import axios from 'axios';

class LLMClient {
  constructor(routeConfig) {
    this.routeConfig = routeConfig;
  }

  /**
   * Send a request to the LLM
   * @param {Object} request
   * @param {string} request.prompt - User's prompt
   * @param {Array} [request.messages] - Chat messages (for chat models)
   * @param {number} [request.maxTokens] - Max tokens to generate
   * @param {number} [request.temperature] - Temperature setting
   * @returns {Promise<Object>} LLM response
   */
  async send(request) {
    const { prompt, messages, maxTokens, temperature = 0.7 } = request;
    const { provider, model, apiKey, baseUrl, endpoint } = this.routeConfig;

    try {
      switch (provider) {
        case 'openai':
          return await this.sendOpenAI(messages || [{ role: 'user', content: prompt }], maxTokens, temperature);
        
        case 'anthropic':
          return await this.sendAnthropic(messages || [{ role: 'user', content: prompt }], maxTokens, temperature);
        
        case 'google':
          return await this.sendGoogle(prompt, maxTokens, temperature);
        
        case 'cohere':
          return await this.sendCohere(prompt, maxTokens, temperature);
        
        default:
          throw new Error(`Unsupported provider: ${provider}`);
      }
    } catch (error) {
      console.error(`Error calling ${provider}:`, error.message);
      throw error;
    }
  }

  async sendOpenAI(messages, maxTokens, temperature) {
    const { model, apiKey, baseUrl, endpoint } = this.routeConfig;
    
    const response = await axios.post(
      `${baseUrl}${endpoint}`,
      {
        model,
        messages,
        max_tokens: maxTokens || this.routeConfig.maxTokens,
        temperature
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return {
      provider: 'openai',
      model,
      content: response.data.choices[0].message.content,
      usage: response.data.usage,
      raw: response.data
    };
  }

  async sendAnthropic(messages, maxTokens, temperature) {
    const { model, apiKey, baseUrl, endpoint } = this.routeConfig;
    
    const response = await axios.post(
      `${baseUrl}${endpoint}`,
      {
        model,
        messages,
        max_tokens: maxTokens || this.routeConfig.maxTokens,
        temperature
      },
      {
        headers: {
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'Content-Type': 'application/json'
        }
      }
    );

    return {
      provider: 'anthropic',
      model,
      content: response.data.content[0].text,
      usage: response.data.usage,
      raw: response.data
    };
  }

  async sendGoogle(prompt, maxTokens, temperature) {
    const { model, apiKey, baseUrl, endpoint } = this.routeConfig;
    
    const response = await axios.post(
      `${baseUrl}${endpoint}?key=${apiKey}`,
      {
        contents: [{
          parts: [{ text: prompt }]
        }],
        generationConfig: {
          maxOutputTokens: maxTokens || this.routeConfig.maxTokens,
          temperature
        }
      },
      {
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );

    return {
      provider: 'google',
      model,
      content: response.data.candidates[0].content.parts[0].text,
      usage: response.data.usageMetadata,
      raw: response.data
    };
  }

  async sendCohere(prompt, maxTokens, temperature) {
    const { model, apiKey, baseUrl, endpoint } = this.routeConfig;
    
    const response = await axios.post(
      `${baseUrl}${endpoint}`,
      {
        prompt,
        max_tokens: maxTokens || this.routeConfig.maxTokens,
        temperature
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return {
      provider: 'cohere',
      model,
      content: response.data.generations[0].text,
      raw: response.data
    };
  }
}

export default LLMClient;
