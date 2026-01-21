import ConfigManager from './config-manager.js';

class LLMRouter {
  constructor() {
    this.configManager = new ConfigManager();
  }

  /**
   * Route a request to the appropriate LLM based on directive
   * @param {Object} directive - The incoming directive/request
   * @param {string} directive.prompt - The user's prompt/message
   * @param {string} [directive.provider] - Specific provider to use
   * @param {string} [directive.agent] - Specific agent to use
   * @param {string} [directive.model] - Specific model to use
   * @param {Array} [directive.keywords] - Keywords for automatic routing
   * @returns {Object} Routing information
   */
  route(directive) {
    const { prompt, provider, agent, model, keywords } = directive;

    // If provider is explicitly specified, use it
    if (provider) {
      return this.buildRouteConfig(provider, agent, model);
    }

    // If keywords are provided, use keyword-based routing
    if (keywords && keywords.length > 0) {
      const routedProvider = this.routeByKeywords(keywords);
      return this.buildRouteConfig(routedProvider.provider, routedProvider.agent, model);
    }

    // Attempt to detect intent from prompt
    const detectedRoute = this.detectIntentFromPrompt(prompt);
    return this.buildRouteConfig(
      detectedRoute.provider,
      detectedRoute.agent,
      detectedRoute.model
    );
  }

  /**
   * Build route configuration with provider, agent, and API key
   */
  buildRouteConfig(provider, agent = 'default', model = null) {
    provider = provider || this.configManager.getRoutingConfig().defaultProvider;
    agent = agent || this.configManager.getRoutingConfig().defaultAgent;

    const providerConfig = this.configManager.getProviderConfig(provider);
    const agentConfig = providerConfig.agents[agent];
    
    if (!agentConfig) {
      throw new Error(`Agent '${agent}' not found for provider '${provider}'`);
    }

    const selectedModel = model || agentConfig.model;
    const apiKey = this.configManager.getApiKey(provider, agent);
    const modelConfig = this.configManager.getModelConfig(provider, selectedModel);

    return {
      provider,
      agent,
      model: selectedModel,
      apiKey,
      baseUrl: providerConfig.baseUrl,
      endpoint: modelConfig.endpoint,
      maxTokens: modelConfig.maxTokens,
      supportsFunctions: modelConfig.supportsFunctions
    };
  }

  /**
   * Route based on keywords
   */
  routeByKeywords(keywords) {
    const routingConfig = this.configManager.getRoutingConfig();
    
    for (const keyword of keywords) {
      const keywordLower = keyword.toLowerCase();
      if (routingConfig.keywords[keywordLower]) {
        const [provider, agentOrModel] = routingConfig.keywords[keywordLower];
        
        // Check if it's an agent or model
        const providerConfig = this.configManager.getProviderConfig(provider);
        const isAgent = providerConfig.agents[agentOrModel] !== undefined;
        
        return {
          provider,
          agent: isAgent ? agentOrModel : 'default',
          model: !isAgent ? agentOrModel : null
        };
      }
    }

    // Default routing
    return {
      provider: routingConfig.defaultProvider,
      agent: routingConfig.defaultAgent,
      model: null
    };
  }

  /**
   * Detect intent from the prompt text
   */
  detectIntentFromPrompt(prompt) {
    const promptLower = prompt.toLowerCase();
    const routingConfig = this.configManager.getRoutingConfig();

    // Check for keywords in the prompt
    for (const [keyword, [provider, agentOrModel]] of Object.entries(routingConfig.keywords)) {
      if (promptLower.includes(keyword)) {
        const providerConfig = this.configManager.getProviderConfig(provider);
        const isAgent = providerConfig.agents[agentOrModel] !== undefined;
        
        return {
          provider,
          agent: isAgent ? agentOrModel : 'default',
          model: !isAgent ? agentOrModel : null
        };
      }
    }

    // Advanced detection patterns
    if (promptLower.match(/write|code|program|function|debug/)) {
      return { provider: 'openai', agent: 'default', model: 'gpt-4' };
    }
    
    if (promptLower.match(/creative|story|poem|artistic/)) {
      return { provider: 'anthropic', agent: 'default', model: 'claude-3-opus' };
    }
    
    if (promptLower.match(/quick|fast|simple/)) {
      return { provider: 'openai', agent: 'default', model: 'gpt-3.5-turbo' };
    }

    // Default
    return {
      provider: routingConfig.defaultProvider,
      agent: routingConfig.defaultAgent,
      model: null
    };
  }

  /**
   * Get available providers and their agents
   */
  getAvailableRoutes() {
    const providers = this.configManager.getAllProviders();
    const routes = {};

    for (const provider of providers) {
      const config = this.configManager.getProviderConfig(provider);
      routes[provider] = {
        name: config.name,
        agents: Object.keys(config.agents),
        models: Object.keys(config.models)
      };
    }

    return routes;
  }
}

export default LLMRouter;
