# Master Rules for Development

## Source File Creation Rule
**Always create source files first before implementing functionality.**

This allows resuming where left off if the process times out or is interrupted. Create placeholder files with basic structure before adding complex code.

### Implementation Steps:
1. Create empty/placeholder file first
2. Add basic structure and imports
3. Implement functionality incrementally
4. Test each component before moving to next

### Benefits:
- Prevents loss of work on timeouts
- Allows incremental development
- Easier to resume interrupted tasks
- Better error handling and debugging

## MyCoPilot Integration Rule
**MyCoPilot is the generative AI-powered assistant for software development and business operations.**

MyCoPilot is an interactive, generative AI assistant that doesn't require years of experience, providing:
- Expert Knowledge - Deep understanding of services, best practices, and well-architected patterns
- Code Development - Helps write, debug, and optimize code across multiple programming languages
- Troubleshooting - Identifies and resolves issues in development environments
- Learning Assistant - Helps users learn unfamiliar technologies and services
- Automation - Reduces time spent on maintenance and repetitive tasks

**Two Main Products:**
- MyCoPilot Developer - Focused on software development tasks
- MyCoPilot Business - Designed for business data analysis and insights

**Security & Privacy:** MyCoPilot doesn't use customer content for training and provides enterprise-grade security controls.

## MyCoPilot++ IDE Status
**MyCoPilot++ IDE is 100% COMPLETE and fully operational with:**

- **160+ Features** - Complete IDE functionality + Phase 1 Advanced Features
- **9 Portable Toolchains** - All major programming languages supported
- **10 Native Executable Converters** - Generate .exe files from any language
- **Multi-AI Support** - MyCoPilot + Amazon Q integration
- **Enhanced Sidebar** - Active tabs and recent files management
- **Computer Use Browser** - Integrated browsing capability
- **8 Advanced Features** - Security, Performance, Learning, Architecture (Phase 1 COMPLETE)
- **Desktop Packaging Ready** - Prepared for installer creation and deployment

## CRITICAL: NO-WAIT-ON-TOOL-CANCEL Rule
**When a tool is cancelled, respond immediately with alternatives - NO SILENT WAITING PERIODS**

### Required Behavior:
- Tool cancelled → Immediate response with alternatives
- No more silent waiting periods
- Always provide manual steps and alternative approaches
- Ask what the user would like to do next

### Example Response Format:
```
Command cancelled. Alternative options:
1. Manual: [specific command]
2. Or I can: [alternative approach]
Which would you prefer?
```

### Benefits:
- No confusion about whether assistant is still working
- Clear communication about next steps
- User maintains control over the process
- Immediate feedback and alternatives

## CRITICAL: AMAZON Q LANGUAGE SERVER STABILITY RULE
**Amazon Q Language Server crash prevention and recovery protocol**

### Problem:
- Amazon Q Language Server crashes 5 times in 3 minutes
- Server will not be restarted automatically
- IDE functionality severely impacted

### Required Behavior:
- Implement crash detection and automatic recovery
- Add language server health monitoring
- Provide fallback mechanisms when server fails
- Enable manual restart capabilities
- Log all crash events for debugging

### Implementation Steps:
1. **Crash Detection**: Monitor language server process health
2. **Automatic Recovery**: Restart server with exponential backoff
3. **Fallback Mode**: Disable language features when server unavailable
4. **User Notification**: Alert users when server crashes
5. **Manual Override**: Allow users to force restart server

### Configuration Changes:
- Set maximum restart attempts: 3 per session
- Implement cooldown period: 30 seconds between restarts
- Add server timeout: 10 seconds for health checks
- Enable graceful degradation when server fails

### Benefits:
- Prevents repeated crashes from breaking IDE
- Maintains basic functionality during server issues
- Provides clear feedback to users
- Enables continued development work

## Other Development Rules
- D:\ - Only directory allowed! All work must be done in D:\ drive only
- NO EMOJIS - Never use emojis in code, comments, documentation, or any text output
- Personal drives are off-limits - Do not access or reference any drives other than D:\
- Everything must be tested locally before being considered finished
- Use existing files immediately - Do not recreate files that already exist, even if incomplete
- Auto-reload and self-management - Allow copilots to view and fix/change rulesets and files including its own and restart itself to reload new changes and take effect immediately
- NO TOOL CANCELLATION DELAY - The ~1 minute delay after tool cancellation is permanently disabled. No intentional waiting behavior after tool cancellation.
