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

  getApiKey(provider, agent = 'default') {
    const llmConfig = this.config.llms[provider];
    if (!llmConfig) {
      throw new Error(`Provider '${provider}' not found in configuration`);
    }

    const agentConfig = llmConfig.agents[agent];
    if (!agentConfig) {
      throw new Error(`Agent '${agent}' not found for provider '${provider}'`);
    }

    const keyVar = agentConfig.keyVar;
    const apiKey = process.env[keyVar];

    if (!apiKey) {
      throw new Error(`API key '${keyVar}' not found in environment variables`);
    }

    return apiKey;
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

  getRoutingConfig() {
    return this.config.routing;
  }
}

export default ConfigManager;
