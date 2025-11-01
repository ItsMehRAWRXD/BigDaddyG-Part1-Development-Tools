# Phase 4: Code Intelligence

## Status: STARTING

## Target: 4 Features (~800 lines total)

### 1. Enhanced Code Completion
- Context-aware suggestions
- Import auto-completion
- Snippet expansion
- Smart ranking

### 2. Advanced Refactoring
- Rename symbol
- Extract method/variable
- Inline variable
- Move to file

### 3. IntelliSense
- Hover information
- Function signatures
- Parameter hints
- Type information

### 4. Symbol Navigation
- Go to definition
- Find all references
- Go to implementation
- Peek definition

## Implementation Approach

- Build on existing codebaseIndexer
- AST parsing for accuracy
- ~200 lines per feature
- Real-time updates

## Files to Create

### Code Completion
- `js/intelligence/codeCompletion.js`
- `js/intelligence/snippetEngine.js`

### Refactoring
- `js/intelligence/refactoring.js`
- `js/intelligence/symbolRenamer.js`

### IntelliSense
- `js/intelligence/hoverProvider.js`
- `js/intelligence/signatureHelper.js`

### Navigation
- `js/intelligence/symbolNavigator.js`
- `js/intelligence/referencesFinder.js`

### Styles
- `css/intelligence.css`

## Success Criteria

- [ ] Context-aware completion working
- [ ] Refactoring operations functional
- [ ] Hover info displaying
- [ ] Symbol navigation accurate
- [ ] ~800 lines total
- [ ] No placeholders
