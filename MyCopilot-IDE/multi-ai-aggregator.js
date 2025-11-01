#!/usr/bin/env node

/**
 * Multi-AI Aggregator
 * Aggregates responses from multiple AI services and provides unified interface
 */

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

class MultiAIAggregator {
    constructor() {
        this.services = {
            openai: {
                name: 'OpenAI',
                available: false,
                endpoint: 'https://api.openai.com/v1/chat/completions'
            },
            anthropic: {
                name: 'Anthropic Claude',
                available: false,
                endpoint: 'https://api.anthropic.com/v1/messages'
            },
            google: {
                name: 'Google Gemini',
                available: false,
                endpoint: 'https://generativelanguage.googleapis.com/v1beta/models'
            },
            local: {
                name: 'Local AI',
                available: false,
                endpoint: 'http://localhost:11434'
            }
        };
        
        this.responses = [];
        this.config = this.loadConfig();
    }

    loadConfig() {
        const configPath = path.join(__dirname, 'ai-config.json');
        if (fs.existsSync(configPath)) {
            try {
                return JSON.parse(fs.readFileSync(configPath, 'utf8'));
            } catch (error) {
                console.log('Warning: Could not load config file, using defaults');
            }
        }
        return {
            timeout: 30000,
            maxRetries: 3,
            enableLogging: true
        };
    }

    async checkServiceAvailability(service) {
        try {
            const response = await fetch(service.endpoint, {
                method: 'HEAD',
                timeout: 5000
            });
            return response.ok;
        } catch (error) {
            return false;
        }
    }

    async initializeServices() {
        console.log('Initializing AI services...');
        
        for (const [key, service] of Object.entries(this.services)) {
            try {
                service.available = await this.checkServiceAvailability(service);
                console.log(`${service.name}: ${service.available ? 'Available' : 'Unavailable'}`);
            } catch (error) {
                console.log(`${service.name}: Error checking availability`);
                service.available = false;
            }
        }
    }

    async queryOpenAI(prompt) {
        if (!this.services.openai.available) {
            throw new Error('OpenAI service not available');
        }

        const response = await fetch(this.services.openai.endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
            },
            body: JSON.stringify({
                model: 'gpt-3.5-turbo',
                messages: [{ role: 'user', content: prompt }],
                max_tokens: 1000
            })
        });

        if (!response.ok) {
            throw new Error(`OpenAI API error: ${response.status}`);
        }

        const data = await response.json();
        return {
            service: 'OpenAI',
            response: data.choices[0].message.content,
            model: data.model,
            usage: data.usage
        };
    }

    async queryAnthropic(prompt) {
        if (!this.services.anthropic.available) {
            throw new Error('Anthropic service not available');
        }

        const response = await fetch(this.services.anthropic.endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': process.env.ANTHROPIC_API_KEY
            },
            body: JSON.stringify({
                model: 'claude-3-sonnet-20240229',
                max_tokens: 1000,
                messages: [{ role: 'user', content: prompt }]
            })
        });

        if (!response.ok) {
            throw new Error(`Anthropic API error: ${response.status}`);
        }

        const data = await response.json();
        return {
            service: 'Anthropic',
            response: data.content[0].text,
            model: data.model,
            usage: data.usage
        };
    }

    async queryLocalAI(prompt) {
        if (!this.services.local.available) {
            throw new Error('Local AI service not available');
        }

        const response = await fetch(`${this.services.local.endpoint}/api/generate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'llama2',
                prompt: prompt,
                stream: false
            })
        });

        if (!response.ok) {
            throw new Error(`Local AI error: ${response.status}`);
        }

        const data = await response.json();
        return {
            service: 'Local AI',
            response: data.response,
            model: data.model || 'local'
        };
    }

    async aggregateResponses(prompt) {
        console.log(`\nQuerying multiple AI services for: "${prompt}"\n`);
        
        const promises = [];
        
        if (this.services.openai.available && process.env.OPENAI_API_KEY) {
            promises.push(this.queryOpenAI(prompt).catch(error => ({
                service: 'OpenAI',
                error: error.message
            })));
        }
        
        if (this.services.anthropic.available && process.env.ANTHROPIC_API_KEY) {
            promises.push(this.queryAnthropic(prompt).catch(error => ({
                service: 'Anthropic',
                error: error.message
            })));
        }
        
        if (this.services.local.available) {
            promises.push(this.queryLocalAI(prompt).catch(error => ({
                service: 'Local AI',
                error: error.message
            })));
        }

        if (promises.length === 0) {
            throw new Error('No AI services available');
        }

        const results = await Promise.allSettled(promises);
        this.responses = results.map(result => result.value || result.reason);
        
        return this.responses;
    }

    displayResults() {
        console.log('\n' + '='.repeat(80));
        console.log('AI RESPONSE AGGREGATION RESULTS');
        console.log('='.repeat(80));
        
        this.responses.forEach((response, index) => {
            console.log(`\n${index + 1}. ${response.service}:`);
            console.log('-'.repeat(40));
            
            if (response.error) {
                console.log(`❌ Error: ${response.error}`);
            } else {
                console.log(`✅ Response: ${response.response}`);
                if (response.model) {
                    console.log(`📊 Model: ${response.model}`);
                }
                if (response.usage) {
                    console.log(`📈 Usage: ${JSON.stringify(response.usage)}`);
                }
            }
        });
        
        console.log('\n' + '='.repeat(80));
    }

    generateSummary() {
        const successful = this.responses.filter(r => !r.error);
        const failed = this.responses.filter(r => r.error);
        
        console.log('\n📊 SUMMARY:');
        console.log(`✅ Successful responses: ${successful.length}`);
        console.log(`❌ Failed responses: ${failed.length}`);
        
        if (successful.length > 1) {
            console.log('\n🔄 Response Comparison:');
            successful.forEach((response, index) => {
                console.log(`${index + 1}. ${response.service}: ${response.response.substring(0, 100)}...`);
            });
        }
    }

    async run() {
        try {
            await this.initializeServices();
            
            const args = process.argv.slice(2);
            if (args.length === 0) {
                console.log('Usage: node multi-ai-aggregator.js "Your question or prompt here"');
                console.log('\nExample: node multi-ai-aggregator.js "Explain quantum computing in simple terms"');
                return;
            }
            
            const prompt = args.join(' ');
            const responses = await this.aggregateResponses(prompt);
            
            this.displayResults();
            this.generateSummary();
            
        } catch (error) {
            console.error('Error:', error.message);
            process.exit(1);
        }
    }
}

// Run the aggregator
if (require.main === module) {
    const aggregator = new MultiAIAggregator();
    aggregator.run();
}

module.exports = MultiAIAggregator;
