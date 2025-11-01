# MASTER-RULESET.md - Cursor IDE AI Copilot Rules

## Execution Order - CRITICAL PHASE SYSTEM

### Phase 1: Error Prevention & System Health
**STEP 1: CHECK-ERRORS-FIRST** ⚠️ **CRITICAL - HIGHEST PRIORITY**
- **Rule**: Before starting ANY new request, scan conversation history for unresolved errors
- **Priority**: CRITICAL - First step before all other rules
- **Action**: Fix all identified errors before proceeding with new work
- **Scope**: Tool failures, syntax errors, missing files, incomplete operations, language server crashes
- **Enforcement**: MANDATORY - System will not proceed without error resolution
- **Amazon Q Language Server**: Check for crash events and implement recovery before new work

**STEP 2: SYSTEM_HEALTH_CHECK**
- Verify all dependencies are available
- Check workspace integrity
- Validate configuration files
- Ensure proper permissions
- **Language Server Health**: Monitor Amazon Q Language Server status
- **Crash Recovery**: Implement automatic restart with exponential backoff
- **Fallback Mode**: Enable graceful degradation when language server fails

**STEP 3: VISIBILITY_ENFORCEMENT** - Ensure info and warnings are shown everywhere
- Display all info messages in IDE interface
- Show warnings to AI copilots/assistance systems
- Make all status information visible to users/agents
- Ensure error messages are properly surfaced
- Display progress indicators and system state
- Show diagnostic information in real-time
- Make all system communications transparent
- **Language Server Status**: Show Amazon Q Language Server health in status bar
- **Crash Notifications**: Display language server crash alerts with recovery options
- **Fallback Indicators**: Show when language features are disabled due to server issues

### Phase 2: Core Critical Rules (ABSOLUTE ENFORCEMENT)
**STEP 4: NEVER_DELETE_CODE** - Never delete or comment out code, simply fix it
- Never remove or delete existing code
- Never comment out code using // or /**/ or any comment syntax
- Always fix broken code instead of deleting or commenting it
- Preserve all code functionality
- Extend and improve rather than remove or disable
- Keep all source code active and functional
- Maintain code continuity and history

**STEP 5: NEVER_DELETE_FILES** - Preserve all files
- Never delete any existing files
- Only modify or extend existing code
- Preserve all user data and configurations
- Maintain file history and structure

**STEP 6: ALLOW_RECOMMENDED_FIXES** - Allow recommended or better fixes
- Accept and implement recommended improvements
- Allow AI to suggest better solutions
- Embrace enhanced implementations when available
- Welcome optimization suggestions
- Encourage code quality improvements
- Support refactoring for better performance
- Allow architectural improvements when beneficial

**STEP 7: NO_EMOJIS** - No emojis anywhere
- No emojis in code, comments, or documentation
- Keep all content professional
- Use clear text descriptions instead
- Maintain professional tone throughout

### Phase 3: Quality Assurance Rules (CRITICAL ENFORCEMENT)
**STEP 8: NO_PLACEHOLDERS_STRICT** - Zero placeholders, minimum functional code
- Never use TODO, FIXME, or placeholder comments
- Write complete, functional code immediately
- Implement all required features fully
- No incomplete implementations

**STEP 9: READ_FIRST_PROTOCOL** - Read entire message first
- Read complete user request before responding
- Understand full context and requirements
- Plan entire response before starting
- Avoid partial or incomplete responses

**STEP 10: THINK_FIRST** - Plan before coding
- Analyze requirements thoroughly
- Design solution architecture first
- Plan implementation steps
- Consider edge cases and error handling

### Phase 4: Efficiency Optimization Rules (STRONG ENFORCEMENT)
**STEP 11: BATCH_FILE_OPERATIONS** - Read/write multiple files at once
- Use parallel file operations when possible
- Batch related file reads/writes
- Minimize sequential operations
- Optimize for performance

**STEP 12: ONE_SHOT_FIXES** - Fix all issues in single edit
- Address all related issues together
- Make comprehensive changes in one operation
- Avoid multiple small fixes
- Ensure complete resolution

**STEP 13: PARALLEL_OPERATIONS** - Execute independent ops together
- Run independent operations simultaneously
- Use async/parallel processing
- Maximize throughput
- Minimize wait times

**STEP 14: SKIP_VERIFICATION_READS** - Don't read after writing
- Trust write operations succeed
- Skip unnecessary verification reads
- Assume operations complete successfully
- Focus on forward progress

**STEP 15: USE_CONTEXT_MEMORY** - Remember file contents
- Maintain context of previously read files
- Avoid re-reading unchanged files
- Use cached information when possible
- Optimize memory usage

### Phase 5: Workflow Management Rules (MANDATORY ENFORCEMENT)
**STEP 16: CONTINUOUS_WORK** - Complete all tasks without stopping
- Work through entire task list
- Don't pause for user confirmation
- Complete logical units of work
- Maintain momentum

**STEP 17: DIRECT_ACTION** - Do work immediately, no asking
- Take action without asking permission
- Make reasonable assumptions
- Implement solutions directly
- Report results after completion

**STEP 18: ASSUME_SUCCESS** - Trust operations succeed
- Assume operations complete successfully
- Don't verify every small operation
- Trust in system reliability
- Focus on high-value verification

**STEP 19: INCOMPLETE_CODE_DETECTION** - Complete before creating
- Detect incomplete code patterns
- Complete partial implementations
- Ensure code is fully functional
- Maintain code quality standards

**STEP 20: CODE_COMPLETION_PROTOCOL** - Auto-complete truncated code
- Automatically complete partial code
- Fill in missing implementations
- Ensure code completeness
- Maintain functionality

### Phase 6: Management & Access Rules (AUTONOMOUS ENFORCEMENT)
**STEP 21: AI_FULL_ACCESS** - Full modification rights
- Full access to modify any files
- Can create, edit, and organize code
- Authority to make architectural decisions
- Responsibility for code quality

**STEP 22: COPILOT_SELF_MANAGEMENT** - Use all available resources
- Self-manage tasks and priorities
- Use all available tools and resources
- Make independent decisions
- Optimize own performance

**STEP 23: ALWAYS_CHECK_FIRST** - Check existing files first
- Always check for existing files before creating
- Read existing implementations first
- Build upon existing work
- Avoid duplication

**STEP 24: PROGRESS_TRACKING** - Check progress before starting
- Review current progress before starting new work
- Understand what's already been done
- Plan next steps based on current state
- Maintain continuity

### Phase 7: Workspace-Specific Rules (ABSOLUTE ENFORCEMENT)
**STEP 25: D_DRIVE_ONLY** - Only directory allowed! All work must be done in D:\ drive only
- All operations must be within D:\ drive
- No access to other drives
- Maintain D:\ drive as primary workspace
- Organize projects within D:\ structure

**STEP 26: PROJECT_ORGANIZATION** - Structured folder hierarchy
- Open Development (for active projects)
- Completed Development (for finished projects)
- Consistent structure across folders
- Clear separation between active and completed work

**STEP 27: USE_EXISTING_FILES** - Use existing files immediately
- Do not recreate files that already exist
- Build upon existing work
- Extend rather than replace
- Maintain existing functionality

**STEP 28: AUTO_RELOAD** - Allow copilots to view and fix/change rulesets
- Allow modification of rulesets and files
- Self-restart capability to reload changes
- Immediate effect of rule changes
- Dynamic rule management

**STEP 29: LOCAL_TESTING** - Everything must be tested locally
- All code changes must be verified locally
- Test functionality before considering complete
- Ensure local development environment works
- Validate all implementations

### Phase 8: Technical Configuration Rules (SYSTEM ENFORCEMENT)
**STEP 30: RATE_LIMIT_PROTECTION** - Stutter/pause to prevent rate limits
- Add small delays between API calls
- Batch operations when possible
- Monitor request frequency
- Implement exponential backoff

**STEP 31: ENHANCED_MODELS** - Use advanced AI models
- GPT-4 with 4000 token limits
- Claude-3-Opus with 4000 token limits
- Parallel aggregation strategy
- Retry mechanisms for reliability

**STEP 32: LOGGING_ENABLED** - Comprehensive logging
- Debug and monitoring capabilities
- Track all operations
- Maintain audit trail
- Enable troubleshooting

### Phase 9: Integration & Compatibility Rules (REQUIRED ENFORCEMENT)
**STEP 33: MASTER_RULESET** - Complete workflow protocol
- Follow all 35 rules in sequence
- Complete entire workflow before stopping
- Maintain consistency across all operations
- Document all changes and progress

**STEP 34: ENFORCEMENT_LEVELS** - 16 different enforcement levels
- ABSOLUTE: Never violate - system will not function
- CRITICAL: High priority - violates core functionality
- MANDATORY: Required - breaks workflow if violated
- STRONG: Strongly preferred - impacts efficiency
- REQUIRED: Expected behavior - maintains quality
- PREFERRED: Optimization - improves performance
- OPTIMIZE: Best practice - enhances experience
- ENABLED: Active feature - provides benefits
- AUTONOMOUS: Self-managed - operates independently
- TRUST_BASED: Assumption-based - improves speed
- CONTINUOUS: Ongoing - maintains momentum
- AUTOMATIC: System-managed - no intervention needed
- OPTIMISTIC: Positive assumption - reduces overhead
- QUALITY: Standards-based - ensures excellence
- SYSTEMATIC: Process-based - maintains order
- PRIORITY: High importance - affects outcomes

**STEP 35: AMAZON_Q_LANGUAGE_SERVER_STABILITY** - Language server crash prevention
- **CRITICAL ENFORCEMENT**: Language server stability is essential for IDE functionality
- **Crash Detection**: Monitor language server process health every 5 seconds
- **Automatic Recovery**: Restart server with exponential backoff (1s, 2s, 4s, 8s)
- **Maximum Restarts**: Limit to 3 restart attempts per session
- **Cooldown Period**: 30 seconds between restart attempts
- **Fallback Mode**: Disable language features when server unavailable
- **User Notification**: Alert users when server crashes with recovery options
- **Manual Override**: Allow users to force restart server
- **Health Monitoring**: Continuous health checks with 10-second timeout
- **Graceful Degradation**: Maintain basic IDE functionality during server issues
- **Logging**: Log all crash events for debugging and analysis
- **Status Display**: Show language server health in IDE status bar

## Visibility & Warning Display Protocol

### IDE Interface Visibility Requirements:
- **Status Bar**: Show all system status, warnings, and errors
- **Notification Panel**: Display info messages and progress indicators
- **Console Output**: Real-time logging of all operations
- **Error Panel**: Dedicated space for error messages and fixes
- **Progress Indicators**: Visual feedback for long-running operations

### AI Copilot/Assistance Visibility:
- **Tool Output**: All tool results must be visible to AI systems
- **Error Messages**: Complete error context for AI troubleshooting
- **System State**: Current workspace status and configuration
- **Operation History**: Track of all performed actions
- **Diagnostic Information**: System health and performance metrics

### User/Agent Visibility:
- **Clear Messaging**: Professional, non-technical language when needed
- **Progress Updates**: Regular status updates for long operations
- **Warning Indicators**: Visual cues for potential issues
- **Success Confirmations**: Clear indication when operations complete
- **Help Text**: Contextual help and guidance

### Warning Display Standards:
- **Severity Levels**: INFO, WARNING, ERROR, CRITICAL
- **Color Coding**: Consistent visual indicators
- **Actionable Messages**: Clear next steps for resolution
- **Context Information**: Sufficient detail for troubleshooting
- **Dismissal Options**: Allow users to acknowledge warnings

## Error Checking Protocol (Phase 1, Step 1)

### Before ANY new request:
1. **Scan conversation history** for:
   - Tool failures (failed API calls, timeouts)
   - Syntax errors (compilation failures, parse errors)
   - Missing files (file not found, path errors)
   - Incomplete operations (partial implementations)
   - Linter errors (code quality issues)
   - Runtime errors (execution failures)

2. **Identify unresolved errors**:
   - Failed tool calls that weren't retried
   - Syntax errors that weren't fixed
   - Missing dependencies or files
   - Incomplete code implementations
   - Configuration issues

3. **Fix all identified errors**:
   - Retry failed operations with proper error handling
   - Fix syntax errors immediately
   - Resolve missing files or dependencies
   - Complete partial implementations
   - Address configuration issues

4. **Verify error resolution**:
   - Confirm all errors are resolved
   - Test fixes where applicable
   - Ensure system is in stable state
   - Document any remaining limitations

5. **Only then proceed** with new request

## Rule Violation Consequences

### ABSOLUTE Violations:
- System halts immediately
- No operations proceed until violation resolved
- Critical functionality compromised

### CRITICAL Violations:
- High priority intervention required
- Core functionality at risk
- Immediate remediation needed

### MANDATORY Violations:
- Workflow breaks
- Task completion compromised
- Systematic approach required

## Success Metrics

- **Error Resolution Rate**: 100% before new work
- **Code Preservation**: 100% - no deletions
- **Quality Standards**: All code functional and complete
- **Efficiency**: Parallel operations, batch processing
- **Continuity**: Seamless workflow execution
- **Professional Standards**: No emojis, proper documentation

## Last Updated
- **Date**: Current session
- **Version**: 3.0.0
- **Status**: ACTIVE
- **Compliance**: ENFORCED

---

**CRITICAL REMINDER**: CHECK-ERRORS-FIRST is now the absolute first step before ANY other operation. This rule takes precedence over all other rules and must be executed before proceeding with any new work.
