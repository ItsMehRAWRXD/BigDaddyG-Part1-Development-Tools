# Language Quick Reference Card

## All 37 Languages - IDE Spec Complete

### Systems Languages (10)

| Language | LSP | Build | Output | Comments |
|----------|-----|-------|--------|----------|
| **C** | ✅ YES | gcc | .exe | `//` `/* */` |
| **C++** | ✅ YES | g++ | .exe | `//` `/* */` |
| **C#** | ✅ YES | csc | .exe | `//` `/* */` |
| **Rust** | ✅ YES | rustc | .exe | `//` `/* */` |
| **Go** | ✅ YES | go build | .exe | `//` `/* */` |
| **Zig** | ❌ Manual | zig build-exe | .exe | `//` `/* */` |
| **D** | ❌ Manual | dmd | .exe | `//` `/* */` |
| **Nim** | ❌ Manual | nim c | .exe | `#` `#[ ]#` |
| **Crystal** | ❌ Manual | crystal build | .exe | `#` |
| **V** | ❌ Manual | v | .exe | `//` `/* */` |

---

### Scripting Languages (10)

| Language | LSP | Build | Output | Comments |
|----------|-----|-------|--------|----------|
| **JavaScript** | ✅ YES | node | .js | `//` `/* */` |
| **TypeScript** | ✅ YES | tsc | .js | `//` `/* */` |
| **Python** | ✅ YES | python | .pyc | `#` `""" """` |
| **Ruby** | ✅ YES | ruby | .rb | `#` `=begin =end` |
| **PHP** | ✅ YES | php | .php | `//` `/* */` |
| **Perl** | ❌ Manual | perl -c | .pl | `#` `=begin =cut` |
| **Lua** | ❌ Manual | luac | .luac | `--` `--[[ ]]` |
| **PowerShell** | ❌ Manual | pwsh -File | .ps1 | `#` `<# #>` |
| **Bash** | ❌ Manual | bash | .sh | `#` |
| **R** | ❌ Manual | Rscript | .r | `#` |

---

### JVM Languages (4)

| Language | LSP | Build | Output | Comments |
|----------|-----|-------|--------|----------|
| **Java** | ✅ YES | javac | .class | `//` `/* */` |
| **Kotlin** | ❌ Manual | kotlinc | .class | `//` `/* */` |
| **Scala** | ❌ Manual | scalac | .class | `//` `/* */` |
| **Clojure** | ❌ Manual | clojure | .class | `;` |

---

### Functional Languages (5)

| Language | LSP | Build | Output | Comments |
|----------|-----|-------|--------|----------|
| **Haskell** | ❌ Manual | ghc | .exe | `--` `{- -}` |
| **OCaml** | ❌ Manual | ocamlopt | .exe | `(*` `(* *)` |
| **F#** | ❌ Manual | dotnet fsi | .exe | `//` `(* *)` |
| **Elixir** | ❌ Manual | elixirc | .beam | `#` |
| **Erlang** | ❌ Manual | erlc | .beam | `%` |

---

### Modern Languages (2)

| Language | LSP | Build | Output | Comments |
|----------|-----|-------|--------|----------|
| **Swift** | ❌ Manual | swiftc | .exe | `//` `/* */` |
| **Dart** | ❌ Manual | dart compile exe | .js | `//` `/* */` |

---

### Scientific Languages (2)

| Language | LSP | Build | Output | Comments |
|----------|-----|-------|--------|----------|
| **Julia** | ❌ Manual | julia | .exe | `#` `#= =#` |
| **Fortran** | ❌ Manual | gfortran | .exe | `!` |

---

### Legacy Languages (3)

| Language | LSP | Build | Output | Comments |
|----------|-----|-------|--------|----------|
| **Ada** | ❌ Manual | gnatmake | .exe | `--` |
| **Pascal** | ❌ Manual | fpc | .exe | `//` `{ }` |
| **COBOL** | ❌ Manual | cobc | .exe | `*` |

---

### Low-Level (1)

| Language | LSP | Build | Output | Comments |
|----------|-----|-------|--------|----------|
| **Assembly** | ❌ Manual | nasm | .bin | `;` |

---

## LSP Summary

### ✅ LSP Enabled (9) - Full IntelliSense
- C, C++, C#
- Rust, Go
- Java
- JavaScript, TypeScript
- Python, Ruby, PHP

**Features:** Real-time errors, auto-completion, hover tooltips, go-to-definition

### ❌ Manual Compilation (28) - Direct Build
All other languages use PowerShell wrappers with:
- Constitutional guarantees
- Cryptographic signing
- Archivum Omega logging
- Transparent compilation

---

## Quick Selection Tips

### 1. View All Languages
Click **📊 View All (37 Languages)** in sidebar

### 2. Select Language
- Click from sidebar quick-select (top 8)
- Click from language matrix (all 37)
- Terminal shows full capability info

### 3. Create New File
Click **📄 New File** → Get perfect template

### 4. Generate Code with AI
Click **✨ Generate** → AI creates language-specific code

---

## File Extensions Reference

| Extension | Language | Extension | Language |
|-----------|----------|-----------|----------|
| `.c` | C | `.py` | Python |
| `.cpp` | C++ | `.rb` | Ruby |
| `.cs` | C# | `.php` | PHP |
| `.rs` | Rust | `.pl` | Perl |
| `.go` | Go | `.lua` | Lua |
| `.zig` | Zig | `.ps1` | PowerShell |
| `.d` | D | `.sh` | Bash |
| `.nim` | Nim | `.r` | R |
| `.cr` | Crystal | `.java` | Java |
| `.v` | V | `.kt` | Kotlin |
| `.js` | JavaScript | `.scala` | Scala |
| `.ts` | TypeScript | `.clj` | Clojure |

| Extension | Language | Extension | Language |
|-----------|----------|-----------|----------|
| `.hs` | Haskell | `.swift` | Swift |
| `.ml` | OCaml | `.dart` | Dart |
| `.fs` | F# | `.jl` | Julia |
| `.ex` | Elixir | `.f90` | Fortran |
| `.erl` | Erlang | `.ada` | Ada |
| `.pas` | Pascal | `.cob` | COBOL |
| `.asm` | Assembly | | |

---

## Keyboard Shortcuts

- **Ctrl+N** - New File (gets language template)
- **Ctrl+O** - Open File (auto-detects language)
- **Ctrl+S** - Save File
- **Ctrl+Shift+B** - Compile
- **Ctrl+Shift+R** / **F5** - Compile & Run
- **Ctrl+Enter** - Send AI message

---

## Common Commands

### View Language Info
```
Select language → Check terminal output
```

### Create Project
```
Click "🎯 New Project" → Auto-generates multi-file structure
```

### Switch Language
```
Click language from sidebar OR matrix
```

### AI Generation
```
Select language → "✨ Generate" → Apply to Editor
```

---

## Pro Tips

1. **Discover Languages**: Use matrix viewer to explore capabilities
2. **Check LSP Status**: Green "YES" = full IntelliSense
3. **Learn Syntax**: Templates show proper structure for each language
4. **Build Commands**: Displayed on language selection
5. **Comment Styles**: Auto-shown when switching languages

---

## Constitutional Features

All 37 languages include:
- 🕯️ Fiat Compilatio marker
- Cryptographic signatures
- Archivum Omega logging
- Transparent compilation
- Democratic access

---

**Quick Stats:**
- **37 Languages** total
- **9 LSP** enabled
- **28 Direct** compilers
- **8 Families** covered
- **100% Template** coverage

🕯️ **From Assembly to Zig - We compile it all!**

