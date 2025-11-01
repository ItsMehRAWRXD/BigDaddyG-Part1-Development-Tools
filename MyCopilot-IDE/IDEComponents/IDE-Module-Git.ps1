#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Git Module - Multiple Git provider implementations

.DESCRIPTION
    Hot-swappable Git integrations:
    1. Native Git CLI
    2. LibGit2Sharp (.NET)
    3. PowerShell-Git module
#>

. "$PSScriptRoot\IDE-Core-Architecture.ps1"

# ============================================================================
# NATIVE GIT CLI PROVIDER
# ============================================================================

class NativeGitProvider : IGitProvider {
    [string]$WorkingDirectory
    
    NativeGitProvider([string]$path) {
        $this.WorkingDirectory = $path
    }
    
    [object] GetStatus() {
        $output = & git -C $this.WorkingDirectory status --porcelain 2>&1
        
        $files = @{
            Modified = @()
            Added = @()
            Deleted = @()
            Untracked = @()
        }
        
        foreach ($line in $output) {
            if ($line -match '^\s*M\s+(.+)$') {
                $files.Modified += $Matches[1]
            }
            elseif ($line -match '^\s*A\s+(.+)$') {
                $files.Added += $Matches[1]
            }
            elseif ($line -match '^\s*D\s+(.+)$') {
                $files.Deleted += $Matches[1]
            }
            elseif ($line -match '^\?\?\s+(.+)$') {
                $files.Untracked += $Matches[1]
            }
        }
        
        $branch = & git -C $this.WorkingDirectory branch --show-current 2>&1
        
        return @{
            Branch = $branch
            Files = $files
            Clean = ($files.Modified.Count + $files.Added.Count + $files.Deleted.Count + $files.Untracked.Count) -eq 0
        }
    }
    
    [void] Stage([string]$file) {
        & git -C $this.WorkingDirectory add $file
    }
    
    [void] Unstage([string]$file) {
        & git -C $this.WorkingDirectory reset HEAD $file
    }
    
    [void] Commit([string]$message) {
        & git -C $this.WorkingDirectory commit -m $message
    }
    
    [void] Push() {
        & git -C $this.WorkingDirectory push
    }
    
    [void] Pull() {
        & git -C $this.WorkingDirectory pull
    }
    
    [object[]] GetLog([int]$count = 10) {
        $output = & git -C $this.WorkingDirectory log --oneline -n $count 2>&1
        
        $commits = @()
        foreach ($line in $output) {
            if ($line -match '^([a-f0-9]+)\s+(.+)$') {
                $commits += @{
                    Hash = $Matches[1]
                    Message = $Matches[2]
                }
            }
        }
        
        return $commits
    }
    
    [string] Diff([string]$file) {
        return & git -C $this.WorkingDirectory diff $file 2>&1 | Out-String
    }
}

# ============================================================================
# POSH-GIT PROVIDER  
# ============================================================================

class PoshGitProvider : IGitProvider {
    [string]$WorkingDirectory
    
    PoshGitProvider([string]$path) {
        $this.WorkingDirectory = $path
        
        # Import posh-git if available
        if (Get-Module -ListAvailable posh-git) {
            Import-Module posh-git -ErrorAction SilentlyContinue
        }
    }
    
    [object] GetStatus() {
        Push-Location $this.WorkingDirectory
        
        try {
            if (Get-Command Get-GitStatus -ErrorAction SilentlyContinue) {
                $status = Get-GitStatus
                
                return @{
                    Branch = $status.Branch
                    Files = @{
                        Modified = $status.Working.Modified
                        Added = $status.Working.Added
                        Deleted = $status.Working.Deleted
                        Untracked = $status.Working.Untracked
                    }
                    Clean = $status.HasWorking -eq $false
                }
            } else {
                # Fallback to native git
                $provider = [NativeGitProvider]::new($this.WorkingDirectory)
                return $provider.GetStatus()
            }
        } finally {
            Pop-Location
        }
    }
    
    [void] Stage([string]$file) {
        & git -C $this.WorkingDirectory add $file
    }
    
    [void] Commit([string]$message) {
        & git -C $this.WorkingDirectory commit -m $message
    }
    
    [void] Push() {
        & git -C $this.WorkingDirectory push
    }
    
    [void] Pull() {
        & git -C $this.WorkingDirectory pull
    }
}

# ============================================================================
# GIT SERVICE (Manager)
# ============================================================================

class GitService {
    [IGitProvider]$Provider
    [string]$ProviderType
    [hashtable]$Repositories
    
    GitService() {
        $this.Repositories = @{}
        $this.ProviderType = 'native'  # default
    }
    
    [IGitProvider] GetProvider([string]$path) {
        if ($this.Repositories.ContainsKey($path)) {
            return $this.Repositories[$path]
        }
        
        $gitProvider = switch ($this.ProviderType) {
            'native' { [NativeGitProvider]::new($path) }
            'poshgit' { [PoshGitProvider]::new($path) }
            default { [NativeGitProvider]::new($path) }
        }
        
        $this.Repositories[$path] = $gitProvider
        return $gitProvider
    }
    
    [void] SetProviderType([string]$type) {
        $this.ProviderType = $type
        $this.Repositories.Clear()  # Clear cache to force new providers
    }
    
    [bool] IsGitRepository([string]$path) {
        $gitDir = Join-Path $path '.git'
        return Test-Path $gitDir
    }
}

function New-GitService {
    return [GitService]::new()
}

# Function is automatically available when dot-sourced

