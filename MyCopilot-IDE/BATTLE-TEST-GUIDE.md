# OmegaBuild GUI - Battle Test Guide

## Test Suite Created

I've created a comprehensive test suite to battle-test the entire OmegaBuild drag-and-drop system:

---

## Test Categories

### 1. Single File Tests (8 files)
Location: `d:\test-samples\single-files\`

Test different language families and LSP vs Manual compilation:

| File | Language | LSP Status | Family | Expected Output |
|------|----------|------------|--------|-----------------|
| `hello.rs` | Rust | ✅ LSP | Systems | `.exe` |
| `hello.go` | Go | ✅ LSP | Systems | `.exe` |
| `hello.py` | Python | ✅ LSP | Scripting | `.pyc` |
| `hello.kt` | Kotlin | ❌ Manual | JVM | `.class` |
| `hello.zig` | Zig | ❌ Manual | Systems | `.exe` |
| `hello.nim` | Nim | ❌ Manual | Systems | `.exe` |
| `hello.hs` | Haskell | ❌ Manual | Functional | `.exe` |
| `hello.lua` | Lua | ❌ Manual | Scripting | `.luac` |

**What to test:**
- Drag individual files one at a time
- Verify compilation succeeds
- Check bin\ folder for output
- Verify Archivum Omega logs in bin\.omega\

---

### 2. Mixed Folder Test (5 files)
Location: `d:\test-samples\mixed-folder\`

Tests batch compilation of multiple languages at once:

| File | Language | LSP | Expected Output |
|------|----------|-----|-----------------|
| `calculator.c` | C | ✅ | `.exe` |
| `calculator.cpp` | C++ | ✅ | `.exe` |
| `calculator.cs` | C# | ✅ | `.exe` |
| `calculator.js` | JavaScript | ✅ | `.js` |
| `calculator.rb` | Ruby | ✅ | `.rb` |

**What to test:**
- Drag the entire `mixed-folder` folder onto GUI
- GUI should detect all 5 supported files
- All 5 should compile in sequence
- Progress bar should show 5/5
- Statistics should show 5 compiled, 5 success

---

### 3. Full Project Tests (3 projects)

#### Rust Project
Location: `d:\test-samples\full-project-rust\`

**Structure:**
```
full-project-rust/
├── Cargo.toml
└── src/
    ├── main.rs (main entry)
    ├── math.rs (math module)
    └── utils.rs (utilities)
```

**What to test:**
- Drag the `full-project-rust` folder
- Should detect 3 `.rs` files
- Compiles using Cargo build system
- Tests multi-module Rust compilation

#### Python Project
Location: `d:\test-samples\full-project-python\`

**Structure:**
```
full-project-python/
├── main.py (main entry)
├── math_ops.py (math module)
└── utils.py (utilities)
```

**What to test:**
- Drag the `full-project-python` folder
- Should detect 3 `.py` files
- Compiles all modules
- Tests Python multi-file projects

#### Go Project
Location: `d:\test-samples\full-project-go\`

**Structure:**
```
full-project-go/
├── go.mod
├── main.go
├── math/
│   └── math.go
└── utils/
    └── utils.go
```

**What to test:**
- Drag the `full-project-go` folder
- Should detect 3 `.go` files
- Compiles using Go module system
- Tests Go package structure

---

## Battle Test Sequence

### Phase 1: Individual Files (Easy)
```
1. Launch GUI: .\Start-OmegaBuild-GUI.ps1
2. Drag: hello.rs → Should compile in ~2-3 seconds
3. Drag: hello.go → Should compile in ~1-2 seconds
4. Drag: hello.py → Should compile in <1 second
5. Check: bin\ folder should have 3 executables
6. Check: bin\.omega\ should have 3 JSON logs
```

**Expected Results:**
- [SUCCESS] All 3 files compile successfully
- Statistics: Compiled: 3 | Success: 3 | Failed: 0
- bin\ contains: hello.exe, hello (go), hello.pyc
- Archivum Omega has 3 timestamped logs

---

### Phase 2: Manual Languages (Medium)
```
1. Clear log in GUI
2. Drag: hello.kt → Kotlin (Manual)
3. Drag: hello.zig → Zig (Manual)
4. Drag: hello.nim → Nim (Manual)
5. Drag: hello.hs → Haskell (Manual)
6. Drag: hello.lua → Lua (Manual)
```

**Expected Results:**
- GUI shows "LSP: Manual - Constitutional wrapper"
- All files compile via PowerShell wrappers
- Authenticode signing attempted (if Windows)
- Constitutional logging for all compilations

---

### Phase 3: Mixed Folder (Hard)
```
1. Clear log in GUI
2. Drag: The entire mixed-folder folder
3. Watch GUI scan and find 5 files
4. Progress bar should go 0% → 20% → 40% → 60% → 80% → 100%
```

**Expected Results:**
- [SCAN] Scanning folder: D:\test-samples\mixed-folder
- [SCAN] Found 5 supported files
- [BUILD] Building calculator.c...
- [BUILD] Building calculator.cpp...
- [BUILD] Building calculator.cs...
- [BUILD] Building calculator.js...
- [BUILD] Building calculator.rb...
- Statistics: Compiled: 5 | Success: 5 | Failed: 0

---

### Phase 4: Full Projects (Very Hard)
```
1. Clear log in GUI
2. Drag: full-project-rust folder
   - Should find 3 .rs files (main, math, utils)
   - Compiles via Cargo
   - Creates single binary

3. Drag: full-project-python folder
   - Should find 3 .py files
   - Compiles all modules
   - Creates 3 .pyc files

4. Drag: full-project-go folder
   - Should find 3 .go files (main, math/math, utils/utils)
   - Compiles via Go toolchain
   - Creates single binary
```

**Expected Results:**
- Each project compiles all its files
- Multi-file dependencies handled
- Build systems (Cargo, Go modules) work correctly
- Archivum Omega logs all compilations

---

## What to Look For

### Success Indicators
- ✅ Green "[SUCCESS]" messages
- ✅ Progress bar completes to 100%
- ✅ Statistics show Compiled = Success
- ✅ bin\ folder has output files
- ✅ bin\.omega\ has JSON logs
- ✅ Status shows "All X files compiled successfully!"

### Expected Warnings (Normal)
- ⚠️ Authenticode signing skipped (if no code certificate)
- ⚠️ "Output already exists" (if not using -Force)
- ⚠️ Unsupported file types (ignored correctly)

### Error Indicators
- ❌ Red "[ERROR]" messages
- ❌ Statistics show Failed > 0
- ❌ Compiler not found errors
- ❌ Syntax errors in test files

---

## GUI Feature Tests

### Test Feature: Drag Highlighting
```
1. Drag a file OVER the drop zone (don't drop yet)
2. Drop zone should turn purple/blue
3. Drop the file
4. Drop zone returns to normal color
```

### Test Feature: Progress Tracking
```
1. Drag a folder with 5+ files
2. Progress bar should animate smoothly
3. Each file should log as it compiles
4. Statistics should update in real-time
```

### Test Feature: Buttons
```
1. Click "Clear Log" → Output log clears
2. Click "View Omega" → Opens bin\.omega folder
3. Click "Open bin/" → Opens bin folder
4. Click "About" → Shows version info
```

### Test Feature: Multiple Drops
```
1. Drag hello.rs → Drop → Compiles
2. WITHOUT CLOSING GUI, drag hello.go → Drop → Compiles
3. Check statistics accumulate (Compiled: 2, Success: 2)
4. Archivum Omega should have 2+ logs
```

---

## Advanced Battle Tests

### Stress Test: Large Folder
```
1. Copy all test files into one big folder (20+ files)
2. Drag the big folder
3. GUI should handle 20+ files smoothly
4. Progress bar should work correctly
5. All files should compile
```

### Error Handling Test
```
1. Create a file with syntax errors (broken.rs)
2. Drag it to GUI
3. Should show red [ERROR] message
4. Statistics should show Failed: 1
5. GUI should continue working (not crash)
```

### Cross-Platform Test (if on Linux/macOS)
```
1. Same tests as above
2. Verify PowerShell 7 works
3. Verify compilers found in PATH
4. Verify file paths work correctly
```

---

## Expected Performance

| Operation | Expected Time | Notes |
|-----------|---------------|-------|
| Single Rust file | 2-5 seconds | Release build |
| Single Go file | 1-2 seconds | Fast compiler |
| Single Python file | <1 second | Bytecode only |
| Mixed folder (5 files) | 5-15 seconds | Sequential |
| Full Rust project | 5-10 seconds | Cargo overhead |
| Full Go project | 2-5 seconds | Go modules |

---

## Troubleshooting

### Compiler Not Found
```
Error: "The term 'rustc' is not recognized"
Solution: Install missing compiler or add to PATH
```

### OmegaBuild Not Loaded
```
Error: "Build-Language is not recognized"
Solution: Verify OmegaBuild.psm1 is in D:\
```

### No Output Files
```
Issue: Compilation succeeds but no .exe files
Solution: Check if compiler actually ran, review logs
```

### Permissions Error
```
Error: "Access denied" when writing files
Solution: Run as Administrator or check folder permissions
```

---

## Success Criteria

The battle test is **successful** if:

1. ✅ All 8 single files compile individually
2. ✅ Mixed folder compiles all 5 files in batch
3. ✅ All 3 full projects compile successfully
4. ✅ GUI remains responsive throughout
5. ✅ Progress bar works correctly
6. ✅ Statistics are accurate
7. ✅ Archivum Omega logs all compilations
8. ✅ No crashes or hangs
9. ✅ bin\ folder contains all expected outputs
10. ✅ Can perform multiple drops without restarting

---

## Quick Test Command (PowerShell)

```powershell
# Automated test runner
Write-Host "Running OmegaBuild Battle Tests..." -ForegroundColor Cyan

# Test each single file
Get-ChildItem D:\test-samples\single-files\*.rs,*.go,*.py | ForEach-Object {
    Write-Host "Testing $($_.Name)..." -ForegroundColor Yellow
    Build-Language $_.FullName -Force
}

# Test mixed folder
Write-Host "Testing mixed folder..." -ForegroundColor Yellow
Get-ChildItem D:\test-samples\mixed-folder\* | Build-Language -Force

# Show statistics
Write-Host "`nArchivum Omega logs:" -ForegroundColor Magenta
Get-ChildItem .\bin\.omega\*.json | Measure-Object | Select-Object Count
```

---

## Next Steps

1. **Launch GUI**: Run `.\Start-OmegaBuild-GUI.ps1`
2. **Start Testing**: Follow Phase 1 → Phase 2 → Phase 3 → Phase 4
3. **Check Results**: Verify bin\ and bin\.omega\
4. **Report Issues**: Note any failures or unexpected behavior
5. **Celebrate**: You've battle-tested a universal compiler! 🕯️

---

🕯️ **Fiat Compilatio. Fiat Memoria. Fiat Ω.**

**From single files to full projects - OmegaBuild compiles it all!**

