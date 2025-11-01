# NO-WAIT-ON-TOOL-CANCEL Rule

## CRITICAL RULE: Immediate Response on Tool Cancellation

### Problem Solved:
- Eliminates silent waiting periods after tool cancellation
- Prevents user confusion about whether assistant is still working
- Provides immediate alternatives and next steps

### Required Behavior:
When any tool call is cancelled, the assistant MUST:

1. **Respond immediately** (no waiting period)
2. **Acknowledge the cancellation** clearly
3. **Provide specific alternatives** with manual steps
4. **Ask what the user prefers** to do next

### Example Response Format:
```
Command cancelled. Alternative options:
1. Manual: [specific command to run]
2. Or I can: [alternative approach]
3. Or we can: [another option]
Which would you prefer?
```

### Implementation:
- No silent periods after tool cancellation
- Always provide actionable alternatives
- Maintain user control over the process
- Clear communication about next steps

### Benefits:
- **No confusion** - User knows exactly what happened
- **Immediate feedback** - No wondering if assistant is still working
- **Clear alternatives** - User can choose how to proceed
- **Maintained control** - User decides next steps

### Status: ACTIVE
This rule is now part of the master ruleset and applies to all interactions.
