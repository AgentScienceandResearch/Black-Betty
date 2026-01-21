import ConfigManager from './config-manager.js';

class LLMRouter {
  constructor() {
    this.configManager = new ConfigManager();
  }

  /**
   * Route a request to the appropriate LLM based on agent identifier
   * @param {Object} request - The incoming request
   * @param {string} [request.agent] - The agent identifier from the application
   * @param {string} request.prompt - The user's prompt/message
   * @param {Array} [request.messages] - Alternative to prompt for chat format
   * @returns {Object} Routing information
   */
  route(request) {
    const { agent, prompt, messages } = request;

    // Validate that we have a prompt or messages
    if (!prompt && !messages) {
      throw new Error('Request must include either "prompt" or "messages"');
    }

    // Get the agent name (use default if not specified)
    const agentName = agent || this.configManager.getDefaultAgent();

    // Get agent configuration
    const agentConfig = this.configManager.getAgent(agentName);

    // Get API key for this agent
    const apiKey = this.configManager.getApiKey(agentName);

    // Get provider configuration
    const providerConfig = this.configManager.getProviderConfig(agentConfig.provider);

    // Get model configuration
    const modelConfig = this.configManager.getModelConfig(agentConfig.provider, agentConfig.model);

    return {
      agent: agentName,
      provider: agentConfig.provider,
      model: agentConfig.model,
      apiKey,
      baseUrl: providerConfig.baseUrl,
      endpoint: modelConfig.endpoint,
      maxTokens: modelConfig.maxTokens,
      supportsFunctions: modelConfig.supportsFunctions,
      temperature: agentConfig.temperature || 0.7
    };
  }

  /**
   * Get all available agents
   */
  getAvailableAgents() {
    return this.configManager.getAllAgents();
  }

  /**
   * Get agent details
   */
  getAgentInfo(agentName) {
    const agent = this.configManager.getAgent(agentName);
    const providerConfig = this.configManager.getProviderConfig(agent.provider);
    const modelConfig = this.configManager.getModelConfig(agent.provider, agent.model);

    return {
      name: agentName,
      description: agent.description,
      provider: {
        name: providerConfig.name,
        type: agent.provider
      },
      model: {
        name: agent.model,
        maxTokens: modelConfig.maxTokens,
        supportsFunctions: modelConfig.supportsFunctions
      },
      temperature: agent.temperature,
      apiKeyVar: agent.apiKeyVar
    };
  }
}

export default LLMRouter;
