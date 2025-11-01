// Complete Amazon Q + AI Integration (All Services)

(function() {
  'use strict';
  
  class CompleteAIProxy {
    constructor() {
      this.proxyUrl = 'http://localhost:3004';
      this.services = ['gemini', 'chatgpt', 'claude', 'kimi', 'ollama'];
      this.init();
    }
    
    async init() {
      try {
        const response = await fetch(`${this.proxyUrl}/status`);
        const status = await response.json();
        console.log('Complete AI Proxy Status:', status);
        this.integrateWithAmazonQ();
      } catch (error) {
        console.warn('AI Proxy not running. Start: start-complete-ai-system.bat');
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
      if (window.amazonQAutoApproveInstance) {
        window.amazonQAutoApproveInstance.aiProxy = this;
        
        // Add individual AI methods
        for (const service of this.services) {
          window.amazonQAutoApproveInstance[service] = async (prompt) => {
            const result = await this.ask(service, prompt);
            window.amazonQAutoApproveInstance.addAIMessage('system', 
              `${service.toUpperCase()}: ${result.reply}`);
            return result;
          };
        }
        
        // Add multi-AI commands
        window.amazonQAutoApproveInstance.askAllAI = async (prompt) => {
          const results = await Promise.allSettled(
            this.services.map(service => this.ask(service, prompt))
          );
          
          results.forEach((result, i) => {
            const service = this.services[i];
            if (result.status === 'fulfilled') {
              window.amazonQAutoApproveInstance.addAIMessage('system',
                `${service.toUpperCase()}: ${result.value.reply}`);
            } else {
              window.amazonQAutoApproveInstance.addAIMessage('system',
                `${service.toUpperCase()}: Error - ${result.reason.message}`);
            }
          });
          
          return results;
        };
        
        // Add comparison command
        window.amazonQAutoApproveInstance.compareAI = async (prompt) => {
          console.log('Comparing AI responses...');
          return window.amazonQAutoApproveInstance.askAllAI(prompt);
        };
        
        console.log('✅ Complete AI Proxy integrated with Amazon Q');
      }
      
      window.completeAI = this;
      console.log('✅ Complete AI available as window.completeAI');
    }
  }
  
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => new CompleteAIProxy());
  } else {
    new CompleteAIProxy();
  }
  
})();