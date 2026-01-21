import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class ConfigManager {
  constructor() {
    this.configPath = path.join(__dirname, '../config/llm-config.json');
    this.config = null;
    this.loadConfig();
  }

  loadConfig() {
    try {
      const configData = fs.readFileSync(this.configPath, 'utf8');
      this.config = JSON.parse(configData);
      console.log('✓ Configuration loaded successfully');
    } catch (error) {
      console.error('Error loading configuration:', error.message);
      throw new Error('Failed to load LLM configuration');
    }
  }

  getAgent(agentName) {
    const agent = this.config.agents[agentName];
    if (!agent) {
      throw new Error(`Agent '${agentName}' not found in configuration`);
    }
    return agent;
  }

  getApiKey(agentName) {
    const agent = this.getAgent(agentName);
    const apiKey = process.env[agent.apiKeyVar];

    if (!apiKey) {
      throw new Error(`API key '${agent.apiKeyVar}' not found in environment variables for agent '${agentName}'`);
    }

    return apiKey;
  }

  getAllAgents() {
    return Object.keys(this.config.agents).map(name => ({
      name,
      description: this.config.agents[name].description,
      provider: this.config.agents[name].provider,
      model: this.config.agents[name].model
    }));
  }

  getDefaultAgent() {
    return this.config.defaultAgent || 'generic';
  }

  getProviderConfig(provider) {
    const config = this.config.llms[provider];
    if (!config) {
      throw new Error(`Provider '${provider}' not found`);
    }
    return config;
  }

  getModelConfig(provider, model) {
    const providerConfig = this.getProviderConfig(provider);
    const modelConfig = providerConfig.models[model];
    if (!modelConfig) {
      throw new Error(`Model '${model}' not found for provider '${provider}'`);
    }
    return modelConfig;
  }

  getAllProviders() {
    return Object.keys(this.config.llms);
  }
}

export default ConfigManager;
