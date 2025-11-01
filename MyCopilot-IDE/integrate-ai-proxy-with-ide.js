// AI Web Proxy IDE Integration Script
// Add this to your IDE's main HTML file or run as a module

(function() {
  'use strict';
  
  class IDEAIProxy {
    constructor() {
      this.proxyUrl = 'http://localhost:3001';
      this.services = ['chatgpt', 'claude', 'gemini', 'kimi'];
      this.init();
    }
    
    async init() {
      // Check if proxy is running
      try {
        const response = await fetch(`${this.proxyUrl}/status`);
        const status = await response.json();
        console.log('AI Proxy Status:', status);
        this.integrateWithIDE();
      } catch (error) {
        console.warn('AI Proxy not running. Start with: D:\\ai-web-proxy\\start-proxy.bat');
      }
    }
    
    async ask(service, prompt) {
      const response = await fetch(`${this.proxyUrl}/ask/${service}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt })
      });
      
      if (!response.ok) throw new Error(`${service} error: ${response.statusText}`);
      return response.json();
    }
    
    integrateWithIDE() {
      // Amazon Q Integration
      if (window.amazonQAutoApproveInstance) {
        window.amazonQAutoApproveInstance.aiProxy = this;
        
        // Add AI commands
        for (const service of this.services) {
          window.amazonQAutoApproveInstance[service] = async (prompt) => {
            const result = await this.ask(service, prompt);
            window.amazonQAutoApproveInstance.addAIMessage('system', 
              `${service.toUpperCase()}: ${result.reply}`);
            return result;
          };
        }
        
        console.log('✅ AI Proxy integrated with Amazon Q');
      }
      
      // MyCoPilot IDE Integration
      if (window.MyCoPilotIDE) {
        window.MyCoPilotIDE.aiProxy = this;
        
        // Add to command palette
        window.MyCoPilotIDE.addCommands([
          { name: 'Ask ChatGPT', action: () => this.promptUser('chatgpt') },
          { name: 'Ask Claude', action: () => this.promptUser('claude') },
          { name: 'Ask Gemini', action: () => this.promptUser('gemini') },
          { name: 'Ask Kimi', action: () => this.promptUser('kimi') }
        ]);
        
        console.log('✅ AI Proxy integrated with MyCoPilot IDE');
      }
      
      // Global window access
      window.aiProxy = this;
      console.log('✅ AI Proxy available globally as window.aiProxy');
    }
    
    promptUser(service) {
      const prompt = window.prompt(`Ask ${service.toUpperCase()}:`);
      if (prompt) {
        this.ask(service, prompt).then(result => {
          console.log(`${service}:`, result.reply);
          alert(`${service}: ${result.reply.substring(0, 200)}...`);
        });
      }
    }
  }
  
  // Auto-initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => new IDEAIProxy());
  } else {
    new IDEAIProxy();
  }
  
})();