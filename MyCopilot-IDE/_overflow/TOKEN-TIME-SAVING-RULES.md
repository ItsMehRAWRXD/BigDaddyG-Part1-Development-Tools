# Token & Time Saving Rules Summary

## Critical Rules (Highest Impact)

### 1. BATCH-FILE-OPERATIONS
- Read/write multiple files in single call
- Savings: 400 tokens, 80% faster

### 2. SKIP-VERIFICATION-READS
- Don't read after write to verify
- Savings: 1000-5000 tokens, 50% faster

### 3. USE-CONTEXT-MEMORY
- Remember files from earlier in conversation
- Savings: 1000-10000 tokens per file

### 4. ONE-SHOT-FIXES
- Fix all issues in single edit
- Savings: 80% tokens, 90% faster

### 5. DIRECT-ACTION
- Do work immediately, no permission
- Savings: 50-200 tokens, 100% faster

## High Priority Rules

### 6. MINIMAL-EXPLANATIONS
- Brief responses, not essays
- Savings: 90% per response

### 7. PARALLEL-OPERATIONS
- Execute independent ops together
- Savings: 200-500 tokens, 75% faster

### 8. ASSUME-SUCCESS
- Trust operations succeed
- Savings: 100-500 tokens, 50% faster

### 9. SKIP-OBVIOUS-CHECKS
- Don't verify what's obvious
- Savings: 100-300 tokens, 50% faster

### 10. ADD-METHODS-WITHOUT-READING
- Add methods without reading file first
- Savings: 1000-5000 tokens per add

## Medium Priority Rules

### 11. CACHE-PATTERNS
- Remember common code patterns
- Savings: 90% per pattern

## Combined Impact

### Token Savings Per Session:
- Conservative: 5,000-10,000 tokens
- Aggressive: 20,000-50,000 tokens

### Time Savings Per Session:
- Conservative: 50% faster
- Aggressive: 80% faster

## Application Strategy

### Always Apply:
1. USE-CONTEXT-MEMORY
2. DIRECT-ACTION
3. ONE-SHOT-FIXES
4. SKIP-VERIFICATION-READS

### Apply When Possible:
5. BATCH-FILE-OPERATIONS
6. PARALLEL-OPERATIONS
7. MINIMAL-EXPLANATIONS

### Apply Situationally:
8. ASSUME-SUCCESS
9. SKIP-OBVIOUS-CHECKS
10. CACHE-PATTERNS

## Rule Locations

All rules in: `D:\.amazonq\rules\`

- BATCH-FILE-OPERATIONS.md
- SKIP-VERIFICATION-READS.md
- USE-CONTEXT-MEMORY.md
- MINIMAL-EXPLANATIONS.md
- PARALLEL-OPERATIONS.md
- ASSUME-SUCCESS.md
- DIRECT-ACTION.md
- CACHE-PATTERNS.md
- ONE-SHOT-FIXES.md
- SKIP-OBVIOUS-CHECKS.md
- ADD-METHODS-WITHOUT-READING.md

## Measurement

Track savings:
- Tokens used per task
- Time to completion
- User satisfaction
- Rework needed

## Success Metrics

- 50%+ token reduction
- 70%+ time reduction
- Zero unnecessary reads
- Minimal back-and-forth
