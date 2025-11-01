function Parse-Struct {
    param([string]$Source)
    
    $structs = @{}
    
    # C struct
    if ($Source -match 'struct\s+(\w+)\s*\{([^}]+)\}') {
        $name = $Matches[1]
        $members = $Matches[2] -split ';' | Where-Object { $_ -match '\S' }
        
        $structs[$name] = @{
            Type = 'struct'
            Members = @()
            Size = 0
        }
        
        foreach ($member in $members) {
            if ($member -match '(\w+)\s+(\w+)') {
                $type = $Matches[1]
                $memberName = $Matches[2]
                
                $structs[$name].Members += @{
                    Type = $type
                    Name = $memberName
                    Offset = $structs[$name].Size
                }
                
                $structs[$name].Size += Get-TypeSize $type
            }
        }
    }
    
    # C++ class
    if ($Source -match 'class\s+(\w+)\s*\{([^}]+)\}') {
        $name = $Matches[1]
        $body = $Matches[2]
        
        $structs[$name] = @{
            Type = 'class'
            Members = @()
            Methods = @()
            VTable = @()  # Virtual method table
        }
        
        # Parse members and methods
        # ... (member and method parsing)
    }
    
    return $structs
}

function Get-TypeSize {
    param([string]$Type)
    
    switch ($Type) {
        'char' { return 1 }
        'short' { return 2 }
        'int' { return 4 }
        'long' { return 8 }
        'float' { return 4 }
        'double' { return 8 }
        'void*' { return 8 }
        default { return 8 }  # Pointer size
    }
}
