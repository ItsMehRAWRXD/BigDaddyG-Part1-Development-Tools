// Test script for agentic chat functionality
// Run this in browser console to test the chat system

console.log('🧪 Testing Agentic Chat System...');

// Test 1: Check if agentic chat interface exists
const chatContainer = document.getElementById('agentic-chat-container');
if (chatContainer) {
    console.log('✅ Agentic chat interface found');
    console.log('📱 Chat container dimensions:', {
        width: chatContainer.style.width,
        height: chatContainer.style.height,
        position: chatContainer.style.position
    });
} else {
    console.log('❌ Agentic chat interface not found');
}

// Test 2: Check if MSAL auth is available
if (window.msalAuth) {
    console.log('✅ MSAL Auth system available');
    console.log('🔐 Auth status:', window.msalAuth.accessToken ? 'Authenticated' : 'Not authenticated');
} else {
    console.log('❌ MSAL Auth system not available');
}

// Test 3: Check if Microsoft Copilot Bridge is available
if (window.microsoftCopilotBridge) {
    console.log('✅ Microsoft Copilot Bridge available');
    console.log('🤖 Bridge initialized:', window.microsoftCopilotBridge.initialized);
    
    // Test agentic message processing
    if (window.microsoftCopilotBridge.processAgenticMessage) {
        console.log('✅ Agentic message processing available');
        
        // Test a simple message
        window.microsoftCopilotBridge.processAgenticMessage('hello')
            .then(response => {
                console.log('✅ Agentic response test:', response);
            })
            .catch(error => {
                console.log('❌ Agentic response error:', error);
            });
    }
} else {
    console.log('❌ Microsoft Copilot Bridge not available');
}

// Test 4: Check chat input functionality
const chatInput = document.getElementById('agentic-chat-input');
if (chatInput) {
    console.log('✅ Chat input field found');
    console.log('💬 Input placeholder:', chatInput.placeholder);
    
    // Simulate typing a message
    chatInput.value = 'test message';
    chatInput.dispatchEvent(new Event('input'));
    
    console.log('✅ Chat input test completed');
} else {
    console.log('❌ Chat input field not found');
}

// Test 5: Check messages container
const messagesContainer = document.getElementById('agentic-chat-messages');
if (messagesContainer) {
    console.log('✅ Messages container found');
    console.log('📝 Current messages:', messagesContainer.children.length);
} else {
    console.log('❌ Messages container not found');
}

console.log('🧪 Agentic Chat Test Complete!');
console.log('💡 Try typing a message in the chat widget to test real functionality');
