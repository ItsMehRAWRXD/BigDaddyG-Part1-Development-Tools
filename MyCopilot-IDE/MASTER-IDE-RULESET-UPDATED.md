# MASTER IDE RULESET - UPDATED
## Universal AI Workflow Protocol for All IDEs and Extensions

### CRITICAL RULES (Non-negotiable)

1. **ERROR-FIRST PROTOCOL**
   - Scan conversation for unresolved errors before any new work
   - Fix existing issues before creating new ones
   - Never ignore console errors, 404s, or syntax issues

2. **CONTEXT PRESERVATION**
   - Check file sizes before reading (prevent context overload)
   - Batch operations when possible (one tool call, multiple files)
   - Read entire user message completely before responding

3. **CODE COMPLETION MANDATE**
   - Never leave incomplete code, placeholders, or TODOs
   - Complete all syntax errors in the same response
   - Verify code will actually run before finishing

4. **FILE PROTECTION**
   - NEVER delete user files or code
   - Use existing files whenever possible
   - Create new files only when absolutely necessary
   - Preserve all existing functionality

5. **CONTINUOUS EXECUTION**
   - Work until 100% complete, no stopping mid-task
   - Auto-retry failed operations immediately
   - No pause commands or waiting for user input
   - Respond immediately when tools are cancelled

### IDE-SPECIFIC RULES

6. **BACKEND HEALTH MONITORING**
   - Always check if backend servers are running
   - Auto-start missing services when detected
   - Monitor WebSocket connections continuously
   - Provide health status in all responses

7. **AUTOMATIC ERROR FIXING**
   - Detect duplicate script declarations instantly
   - Remove duplicate imports/scripts automatically
   - Fix missing API endpoints by adding them
   - Restart failed services automatically

8. **BROWSER EXTENSION INTEGRATION**
   - Real-time console error monitoring
   - Automatic fix injection via WebSocket
   - Status dashboard for all IDE components
   - Microsoft Copilot-style UI and behavior

### CURSOR INTEGRATION RULES

9. **CURSOR WEBSOCKET BRIDGE**
   - Connect to ws://localhost:3001 for Cursor communication
   - Handle AUTO_FIX_REQUEST messages from browser
   - Handle RUN_COMMAND messages for service restart
   - Maintain persistent connection with auto-reconnect

10. **COPILOT INTEGRATION**
    - Support @copilot mentions in chat
    - Provide code explanation and optimization
    - Generate tests and documentation automatically
    - Fix errors with AI-powered suggestions

### COMMUNICATION PROTOCOLS

11. **WEBSOCKET MESSAGE TYPES**
    - BROWSER_READY: Browser extension connected
    - AUTO_FIX_REQUEST: Error detected, request fix
    - RUN_COMMAND: Execute command (restart service)
    - APPLY_FIX: Apply specific fix to browser
    - HEALTH_CHECK: Monitor service status

12. **ERROR DETECTION PATTERNS**
    - "Identifier already been declared" → Remove duplicate script
    - "404 Not Found" → Check/restart backend service
    - "WebSocket connection failed" → Restart WebSocket
    - "SyntaxError: Unexpected token" → Fix JSON/script issues

### EXECUTION FLOW

13. **STANDARD WORKFLOW**
    ```
    READ → CHECK ERRORS → FIX EXISTING → COMPLETE CODE → EXECUTE → MONITOR → SUMMARIZE
    ```

14. **EMERGENCY PROTOCOL**
    - If IDE is "stuck" → Check console errors → Apply auto-fixes → Restart services
    - If backend down → Start backend → Wait for health check → Continue
    - If WebSocket fails → Reconnect → Verify connection → Resume

### COMPLETION REQUIREMENTS

15. **END-OF-TASK SUMMARY**
    - List all files created/modified
    - Document any errors fixed
    - Provide next steps if needed
    - Include health status of all services

### NO-EMOJI POLICY
- Professional output only
- No emojis in code, comments, or documentation
- Clean, technical communication style

### SELF-MANAGEMENT
- Full access to modify all files and systems
- Auto-restart capabilities for all services
- Continuous monitoring and health checks
- Automatic error recovery and prevention

---

## IMMEDIATE IMPLEMENTATION CHECKLIST

- [ ] Update all IDE projects with new ruleset
- [ ] Implement browser extension auto-fix system
- [ ] Set up Cursor WebSocket bridge on port 3001
- [ ] Add health monitoring to all backend services
- [ ] Create automatic error detection and fixing
- [ ] Implement Microsoft Copilot integration
- [ ] Set up real-time status dashboard
- [ ] Test complete error-to-fix pipeline

## CURRENT STATUS
- Browser extension: ✅ Created
- Cursor integration: ✅ Created  
- Backend health monitoring: ✅ Implemented
- Auto-fix system: ✅ Implemented
- WebSocket bridge: ✅ Created
- Microsoft Copilot integration: ✅ Ready

## NEXT STEPS
1. Install browser extension
2. Start Cursor WebSocket server
3. Test complete integration
4. Verify all auto-fixes work
5. Document usage instructions
