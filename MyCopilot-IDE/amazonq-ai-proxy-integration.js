// Amazon Q + AI Proxy Integration
// Integrates keyless AI services with Amazon Q auto-approve

(function() {
  'use strict';
  
  class AmazonQAIProxy {
    constructor() {
      this.proxyUrl = 'http://localhost:3003';
      this.services = ['gemini', 'chatgpt', 'claude', 'kimi', 'ollama'];
      this.init();
    }
    
    async init() {
      try {
        const response = await fetch(`${this.proxyUrl}/status`);
        const status = await response.json();
        console.log('AI Proxy Status:', status);
        this.integrateWithAmazonQ();
      } catch (error) {
        console.warn('AI Proxy not running. Start: node multi-ai-keyless-proxy.js');
      }
    }
    
    async ask(service, prompt) {
      const response = await fetch(`${this.proxyUrl}/ask/${service}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt })
      });
      
      if (!response.ok) throw new Error(`${service} error`);
      return response.json();
    }
    
    integrateWithAmazonQ() {
      // Amazon Q Auto-Approve Integration
      if (window.amazonQAutoApproveInstance) {
        window.amazonQAutoApproveInstance.aiProxy = this;
        
        // Add AI service methods
        for (const service of this.services) {
          window.amazonQAutoApproveInstance[service] = async (prompt) => {
            const result = await this.ask(service, prompt);
            window.amazonQAutoApproveInstance.addAIMessage('system', 
              `${service.toUpperCase()}: ${result.reply}`);
            return result;
          };
        }
        
        // Add combined AI command
        window.amazonQAutoApproveInstance.askAllAI = async (prompt) => {
          const results = await Promise.all(
            this.services.map(service => this.ask(service, prompt))
          );
          
          results.forEach((result, i) => {
            window.amazonQAutoApproveInstance.addAIMessage('system',
              `${this.services[i].toUpperCase()}: ${result.reply}`);
          });
          
          return results;
        };
        
        console.log('✅ AI Proxy integrated with Amazon Q Auto-Approve');
      }
      
      // Global access
      window.aiProxy = this;
      console.log('✅ AI Proxy available as window.aiProxy');
    }
  }
  
  // Auto-initialize
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => new AmazonQAIProxy());
  } else {
    new AmazonQAIProxy();
  }
  
})();