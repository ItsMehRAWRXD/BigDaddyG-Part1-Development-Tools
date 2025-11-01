function Parse-ComplexFlow {
    param([string]$Source)
    
    $ir = @()
    
    # While loops
    if ($Source -match 'while\s*\(([^)]+)\)\s*\{([^}]+)\}') {
        $condition = $Matches[1]
        $body = $Matches[2]
        
        $ir += @{
            Op = 'Loop'
            Condition = Parse-Condition $condition
            Body = Parse-Body $body
        }
    }
    
    # For loops
    if ($Source -match 'for\s*\(([^;]+);([^;]+);([^)]+)\)\s*\{([^}]+)\}') {
        $init = $Matches[1]
        $condition = $Matches[2]
        $increment = $Matches[3]
        $body = $Matches[4]
        
        $ir += Parse-Statement $init
        $ir += @{
            Op = 'Loop'
            Condition = Parse-Condition $condition
            Body = (Parse-Body $body) + (Parse-Statement $increment)
        }
    }
    
    # Switch/Case
    if ($Source -match 'switch\s*\(([^)]+)\)\s*\{([^}]+)\}') {
        $expr = $Matches[1]
        $cases = $Matches[2]
        
        $ir += @{
            Op = 'Switch'
            Expr = Parse-Expression $expr
            Cases = Parse-Cases $cases
        }
    }
    
    # Try/Catch
    if ($Source -match 'try\s*\{([^}]+)\}\s*catch\s*\(([^)]+)\)\s*\{([^}]+)\}') {
        $tryBody = $Matches[1]
        $exception = $Matches[2]
        $catchBody = $Matches[3]
        
        $ir += @{
            Op = 'TryCatch'
            Try = Parse-Body $tryBody
            Catch = Parse-Body $catchBody
            Exception = $exception
        }
    }
    
    return $ir
}
