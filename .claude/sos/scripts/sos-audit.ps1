[CmdletBinding()]
param(
    [string]$TargetPath = (Get-Location).Path
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$targetFullPath = [System.IO.Path]::GetFullPath($TargetPath)

if (!(Test-Path -LiteralPath $targetFullPath)) {
    throw "Target path not found: $targetFullPath"
}

function Test-RelativePath {
    param([string]$RelativePath)
    Test-Path -LiteralPath (Join-Path $targetFullPath $RelativePath)
}

function Get-RelativePath {
    param([string]$FullName)
    $FullName.Substring($targetFullPath.Length).TrimStart('\', '/')
}

function Test-Frontmatter {
    param([string]$Path)

    $firstLine = Get-Content -LiteralPath $Path -TotalCount 1 -ErrorAction Stop
    return $firstLine -eq '---'
}

function Get-TextContent {
    param([string]$Path)

    if (!(Test-Path -LiteralPath $Path)) {
        return ''
    }

    return Get-Content -LiteralPath $Path -Raw -ErrorAction Stop
}

function Test-ContentReference {
    param(
        [string]$Content,
        [string]$RelativePath
    )

    if ([string]::IsNullOrWhiteSpace($Content)) {
        return $false
    }

    $variants = @(
        $RelativePath,
        $RelativePath.Replace('\', '/'),
        $RelativePath.Replace('/', '\')
    ) | Sort-Object -Unique

    foreach ($variant in $variants) {
        if ($Content.IndexOf($variant, [System.StringComparison]::OrdinalIgnoreCase) -ge 0) {
            return $true
        }
    }

    return $false
}

function Get-PropertyValue {
    param(
        [object]$Object,
        [string]$Name,
        [object]$Default = ''
    )

    if ($null -eq $Object) {
        return $Default
    }

    $property = $Object.PSObject.Properties[$Name]
    if ($null -eq $property -or $null -eq $property.Value) {
        return $Default
    }

    return $property.Value
}

function Compare-SosVersion {
    param(
        [string]$Left,
        [string]$Right
    )

    if ([string]::IsNullOrWhiteSpace($Left) -or [string]::IsNullOrWhiteSpace($Right)) {
        return $null
    }

    $leftCore = ($Left -split '[+-]', 2)[0]
    $rightCore = ($Right -split '[+-]', 2)[0]
    $leftParts = @($leftCore -split '\.' | ForEach-Object { [int]$_ })
    $rightParts = @($rightCore -split '\.' | ForEach-Object { [int]$_ })
    $max = [Math]::Max($leftParts.Count, $rightParts.Count)

    for ($index = 0; $index -lt $max; $index++) {
        $leftPart = if ($index -lt $leftParts.Count) { $leftParts[$index] } else { 0 }
        $rightPart = if ($index -lt $rightParts.Count) { $rightParts[$index] } else { 0 }

        if ($leftPart -gt $rightPart) {
            return 1
        }

        if ($leftPart -lt $rightPart) {
            return -1
        }
    }

    return 0
}

function Get-RunningHelperVersion {
    $scriptRoot = if ($PSScriptRoot) { $PSScriptRoot } else { Split-Path -Parent $PSCommandPath }
    $candidates = @(
        (Join-Path $scriptRoot '..\sos.json'),
        (Join-Path $scriptRoot '..\manifest.json'),
        (Join-Path $scriptRoot '..\..\..\manifest.json')
    )

    foreach ($candidate in $candidates) {
        $fullPath = [System.IO.Path]::GetFullPath($candidate)
        if (!(Test-Path -LiteralPath $fullPath)) {
            continue
        }

        try {
            $json = Get-Content -Raw -LiteralPath $fullPath | ConvertFrom-Json
            if ($json.sos_version) {
                return $json.sos_version
            }
        }
        catch {
        }
    }

    return '0.0.0'
}

function Get-MarkdownTableCells {
    param([string]$Line)

    $trimmed = $Line.Trim()
    if (!$trimmed.StartsWith('|')) {
        return @()
    }

    $trimmed = $trimmed.Trim('|')
    return @($trimmed -split '\|' | ForEach-Object { $_.Trim() })
}

function Normalize-SemanticCandidate {
    param([string]$Term)

    $value = (($Term -replace '[`*_#\[\]\(\)]', '') -replace '\s+', ' ').Trim()
    $value = $value -replace '[\.,:;!?]+$', ''

    if ([string]::IsNullOrWhiteSpace($value) -or $value.Contains('.')) {
        return ''
    }

    $words = @($value -split ' ')
    $isAcronym = $value -cmatch '^[A-Z0-9&-]{3,}$'
    if ($words.Count -lt 2 -and !$isAcronym) {
        return ''
    }

    return $value
}

function Split-AliasCell {
    param([string]$Cell)

    return @($Cell -split '[,;]' | ForEach-Object { Normalize-SemanticCandidate $_ } | Where-Object { $_ })
}

function Remove-MarkdownNoise {
    param([string]$Content)

    $withoutFrontmatter = $Content -replace '(?s)^---.*?---', ''
    $withoutCodeBlocks = $withoutFrontmatter -replace '(?s)```.*?```', ''
    return $withoutCodeBlocks -replace '`[^`]*`', ''
}

function Get-RegisteredActorTerms {
    $terms = [System.Collections.Generic.HashSet[string]]::new([System.StringComparer]::OrdinalIgnoreCase)
    $actorsPath = Join-Path $targetFullPath '.claude\ACTORS.md'
    $actorsContent = Get-TextContent $actorsPath

    foreach ($line in ($actorsContent -split '\r?\n')) {
        $cells = @(Get-MarkdownTableCells $line)
        if ($cells.Count -lt 2) {
            continue
        }

        $first = $cells[0].ToLowerInvariant()
        if ($first -eq 'name' -or $first -eq 'role' -or $first.StartsWith('-') -or $first -eq '') {
            continue
        }

        foreach ($cell in @($cells[0], $cells[1])) {
            foreach ($term in (Split-AliasCell $cell)) {
                [void]$terms.Add($term)
            }
        }
    }

    return ,$terms
}

function Get-MissingActorsAliasColumns {
    $findings = New-Object System.Collections.Generic.List[string]
    $actorsPath = Join-Path $targetFullPath '.claude\ACTORS.md'
    $actorsContent = Get-TextContent $actorsPath

    foreach ($line in ($actorsContent -split '\r?\n')) {
        $cells = @(Get-MarkdownTableCells $line)
        if ($cells.Count -lt 2) {
            continue
        }

        $first = $cells[0].ToLowerInvariant()
        $hasActorHeader = $first -eq 'name' -or $first -eq 'role'
        $hasAliases = @($cells | Where-Object { $_.ToLowerInvariant() -eq 'aliases' }).Count -gt 0
        $isSeparator = @($cells | Where-Object { $_ -notmatch '^:?-{3,}:?$' }).Count -eq 0

        if ($hasActorHeader -and !$hasAliases -and !$isSeparator) {
            $findings.Add(".claude\ACTORS.md table ""$($cells -join ' | ')"" lacks Aliases column")
        }
    }

    return @($findings | Sort-Object)
}

function Get-ReservedVaultRegistryPaths {
    $reservedNames = @(
        'actor',
        'actors',
        'people',
        'person',
        'persons',
        'roster',
        'team',
        'teams',
        'stakeholder',
        'stakeholders',
        'stakeholder-register',
        'stakeholder-registry'
    )

    $vaultPath = Join-Path $targetFullPath 'vault'
    if (!(Test-Path -LiteralPath $vaultPath)) {
        return @()
    }

    return @(
        Get-ChildItem -LiteralPath $vaultPath -Recurse -Force -File -Filter '*.md' |
            Where-Object { $reservedNames -contains [System.IO.Path]::GetFileNameWithoutExtension($_.Name).ToLowerInvariant() } |
            ForEach-Object { Get-RelativePath $_.FullName } |
            Sort-Object
    )
}

function Get-UnregisteredSemanticCandidates {
    $stoplist = @(
        'actors',
        'agents',
        'api',
        'cli',
        'claude',
        'claude code',
        'codex',
        'commands',
        'current sos version',
        'git',
        'github',
        'json',
        'kb',
        'mcp',
        'node',
        'pm',
        'powershell',
        'read-only sos',
        'readme',
        'schema',
        'solutionos',
        'sos',
        'sos cli',
        'stone',
        'tools',
        'workflow',
        'yaml'
    )

    $registeredTerms = Get-RegisteredActorTerms
    $counts = @{}
    $candidateRegex = [regex]"\b(?:[A-Z][A-Za-z0-9&'.-]{2,}|[A-Z]{2,})(?:[ \t]+(?:[A-Z][A-Za-z0-9&'.-]{2,}|[A-Z]{2,})){0,3}\b"
    $scanFiles = New-Object System.Collections.Generic.List[System.IO.FileInfo]

    foreach ($relativeDir in @('vault\wiki', '.claude')) {
        $dir = Join-Path $targetFullPath $relativeDir
        if (Test-Path -LiteralPath $dir) {
            Get-ChildItem -LiteralPath $dir -Recurse -Force -File -Filter '*.md' |
                Where-Object {
                    $relative = (Get-RelativePath $_.FullName).Replace('\', '/')
                    !$relative.StartsWith('.claude/sos/') -and
                    !$relative.StartsWith('.claude/commands/') -and
                    $relative -ne '.claude/ACTORS.md'
                } |
                ForEach-Object { $scanFiles.Add($_) }
        }
    }

    foreach ($file in $scanFiles) {
        $content = Remove-MarkdownNoise (Get-TextContent $file.FullName)
        foreach ($match in $candidateRegex.Matches($content)) {
            $term = Normalize-SemanticCandidate $match.Value
            if (!$term) {
                continue
            }

            $key = $term.ToLowerInvariant()
            if ($stoplist -contains $key -or $registeredTerms.Contains($term)) {
                continue
            }

            if (!$counts.ContainsKey($key)) {
                $counts[$key] = [pscustomobject]@{ Term = $term; Count = 0 }
            }

            $counts[$key].Count += 1
        }
    }

    return @(
        $counts.Values |
            Where-Object { $_.Count -ge 2 } |
            Sort-Object @{ Expression = 'Count'; Descending = $true }, Term |
            Select-Object -First 25 |
            ForEach-Object { "$($_.Term) ($($_.Count))" }
    )
}

function Get-FirstTableHeader {
    param([string]$Content)

    foreach ($line in ($Content -split '\r?\n')) {
        $cells = @(Get-MarkdownTableCells $line)
        if ($cells.Count -eq 0) {
            continue
        }

        $isSeparator = @($cells | Where-Object { $_ -notmatch '^:?-{3,}:?$' }).Count -eq 0
        if (!$isSeparator) {
            return @($cells)
        }
    }

    return @()
}

function Get-MissingArchiveManifestColumns {
    $manifestPath = Join-Path $targetFullPath 'vault\archive\_manifest.md'
    if (!(Test-Path -LiteralPath $manifestPath)) {
        return @()
    }

    $requiredColumns = @('Path', 'Kind', 'Period', 'Status', 'Processed Into', 'Hash', 'Notes')
    $header = @(Get-FirstTableHeader (Get-TextContent $manifestPath))

    if ($header.Count -eq 0) {
        return @($requiredColumns | ForEach-Object { "vault\archive\_manifest.md -> $_" })
    }

    return @(
        $requiredColumns |
            Where-Object { $header -notcontains $_ } |
            ForEach-Object { "vault\archive\_manifest.md -> $_" } |
            Sort-Object
    )
}

function Test-ArchiveManifestReference {
    param(
        [string]$Content,
        [string]$RelativePath
    )

    $cleanPath = $RelativePath -replace '[\\/]+$', ''
    $name = [System.IO.Path]::GetFileName($cleanPath)

    return (
        (Test-ContentReference $Content $cleanPath) -or
        (Test-ContentReference $Content "$cleanPath/") -or
        (Test-ContentReference $Content $name)
    )
}

function Get-UnindexedArchiveItems {
    $archivePath = Join-Path $targetFullPath 'vault\archive'
    $manifestPath = Join-Path $targetFullPath 'vault\archive\_manifest.md'
    if (!(Test-Path -LiteralPath $archivePath) -or !(Test-Path -LiteralPath $manifestPath)) {
        return @()
    }

    $manifestContent = Get-TextContent $manifestPath
    $controlNames = @('README.md', '_manifest.md')

    return @(
        Get-ChildItem -LiteralPath $archivePath -Force |
            Where-Object { $controlNames -notcontains $_.Name } |
            ForEach-Object {
                $relative = (Get-RelativePath $_.FullName).Replace('\', '/')
                if ($_.PSIsContainer) {
                    "$relative/"
                }
                else {
                    $relative
                }
            } |
            Where-Object { !(Test-ArchiveManifestReference $manifestContent $_) } |
            Sort-Object
    )
}

function Test-SkipArchiveCandidatePath {
    param([string]$RelativePath)

    if ([string]::IsNullOrWhiteSpace($RelativePath)) {
        return $false
    }

    $excludedRoots = @('.git', '.backlog', '.claude', 'node_modules', 'templates', 'vault', 'coverage', 'dist', 'build')
    $root = @($RelativePath.Replace('\', '/') -split '/')[0]
    return $excludedRoots -contains $root
}

function Test-LooseArchiveCandidateName {
    param([string]$Name)

    $lower = $Name.ToLowerInvariant()
    if ($lower -eq 'readme.md' -or $lower -eq '_manifest.md') {
        return $false
    }

    return $lower -match '(^|[-_. ])(?:19\d{2}|20\d{2}|q[1-4]|emails?|correspondence|meetings?|minutes|archive|archived|history|historical|temp|tmp|old|legacy)([-_. ]|$)'
}

function Get-LooseArchiveCandidates {
    $findings = New-Object System.Collections.Generic.List[string]

    function Search-Candidates {
        param([string]$Path)

        foreach ($entry in Get-ChildItem -LiteralPath $Path -Force) {
            $relative = (Get-RelativePath $entry.FullName).Replace('\', '/')
            if (Test-SkipArchiveCandidatePath $relative) {
                continue
            }

            if ($entry.PSIsContainer) {
                if (Test-LooseArchiveCandidateName $entry.Name) {
                    $findings.Add("$relative/")
                    continue
                }

                Search-Candidates $entry.FullName
            }
            elseif (Test-LooseArchiveCandidateName $entry.Name) {
                $findings.Add($relative)
            }

            if ($findings.Count -ge 25) {
                return
            }
        }
    }

    Search-Candidates $targetFullPath
    return @($findings | Sort-Object -Unique | Select-Object -First 25)
}

function Test-Gitignored {
    param([string]$RelativePath)

    $gitignore = Join-Path $targetFullPath '.gitignore'
    if (!(Test-Path -LiteralPath $gitignore)) {
        return $false
    }

    $content = Get-Content -Raw -LiteralPath $gitignore
    $escaped = [Regex]::Escape($RelativePath)
    return $content -match "(?m)^\s*/?$escaped/?\s*$"
}

function Test-SecretLikeValue {
    param([object]$Value)

    if ($null -eq $Value -or !($Value -is [string])) {
        return $false
    }

    return ($Value -match '(ghp_|github_pat_|glpat-|xox[baprs]-|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{35})' -or
        $Value -match 'https?://[^/\s]+:[^@\s]+@')
}

function Get-BridgeModeIssues {
    param([object]$Metadata)

    $findings = New-Object System.Collections.Generic.List[string]
    $relationships = Get-PropertyValue $Metadata 'repo_relationships' $null
    if ($null -eq $relationships) {
        return @()
    }

    $role = Get-PropertyValue $relationships 'role' ''
    if (@('', 'solution-control', 'product', 'bridge') -notcontains $role) {
        $findings.Add("repo_relationships.role has invalid value `"$role`"")
    }

    $products = @(Get-PropertyValue $relationships 'products' @())
    $productIds = New-Object System.Collections.Generic.HashSet[string]
    for ($index = 0; $index -lt $products.Count; $index++) {
        $product = $products[$index]
        $prefix = "repo_relationships.products[$index]"
        $id = Get-PropertyValue $product 'id' ''
        if ([string]::IsNullOrWhiteSpace($id)) { $findings.Add("$prefix.id is required") } else { [void]$productIds.Add($id) }
        if ([string]::IsNullOrWhiteSpace((Get-PropertyValue $product 'name' ''))) { $findings.Add("$prefix.name is required") }
        if ([string]::IsNullOrWhiteSpace((Get-PropertyValue $product 'remote' '')) -and [string]::IsNullOrWhiteSpace((Get-PropertyValue $product 'local_path' ''))) { $findings.Add("$prefix must include remote or local_path") }
        if ([string]::IsNullOrWhiteSpace((Get-PropertyValue $product 'issue_tracker_repo' ''))) { $findings.Add("$prefix.issue_tracker_repo is required") }
        foreach ($field in @('remote', 'local_path')) {
            if (Test-SecretLikeValue (Get-PropertyValue $product $field '')) { $findings.Add("$prefix.$field contains possible secret/token") }
        }
    }

    $bridges = @(Get-PropertyValue $relationships 'bridges' @())
    for ($index = 0; $index -lt $bridges.Count; $index++) {
        $bridge = $bridges[$index]
        $prefix = "repo_relationships.bridges[$index]"
        $productId = Get-PropertyValue $bridge 'product_id' ''
        if ([string]::IsNullOrWhiteSpace((Get-PropertyValue $bridge 'id' ''))) { $findings.Add("$prefix.id is required") }
        if ([string]::IsNullOrWhiteSpace($productId)) { $findings.Add("$prefix.product_id is required") } elseif ($productIds.Count -gt 0 -and !$productIds.Contains($productId)) { $findings.Add("$prefix.product_id `"$productId`" is not registered in products[]") }
        if ([string]::IsNullOrWhiteSpace((Get-PropertyValue $bridge 'segment' ''))) { $findings.Add("$prefix.segment is required") }
        if (@(Get-PropertyValue $bridge 'workstreams' @()).Count -eq 0) { $findings.Add("$prefix.workstreams must include at least one workstream") }
        $productIssue = Get-PropertyValue $bridge 'product_issue' $null
        if ([string]::IsNullOrWhiteSpace((Get-PropertyValue $productIssue 'repo' ''))) { $findings.Add("$prefix.product_issue.repo is required") }
        if ([string]::IsNullOrWhiteSpace((Get-PropertyValue $productIssue 'number' '')) -and [string]::IsNullOrWhiteSpace((Get-PropertyValue $productIssue 'url' ''))) { $findings.Add("$prefix.product_issue.number or .url is required") }
        if ([string]::IsNullOrWhiteSpace((Get-PropertyValue $productIssue 'visibility' ''))) { $findings.Add("$prefix.product_issue.visibility is required") }
        $implementation = Get-PropertyValue $bridge 'implementation' $null
        if ([string]::IsNullOrWhiteSpace((Get-PropertyValue $implementation 'repo_role' ''))) { $findings.Add("$prefix.implementation.repo_role is required") }
        if ([string]::IsNullOrWhiteSpace((Get-PropertyValue $implementation 'branch' ''))) { $findings.Add("$prefix.implementation.branch is required") }
        if ([string]::IsNullOrWhiteSpace((Get-PropertyValue $implementation 'product_subdir' ''))) { $findings.Add("$prefix.implementation.product_subdir is required") }
        $promotion = Get-PropertyValue $bridge 'promotion' $null
        if ([string]::IsNullOrWhiteSpace((Get-PropertyValue $promotion 'target_repo' ''))) { $findings.Add("$prefix.promotion.target_repo is required") }
        if ([string]::IsNullOrWhiteSpace((Get-PropertyValue $promotion 'target_branch' '')) -and [string]::IsNullOrWhiteSpace((Get-PropertyValue $promotion 'target_pr' ''))) { $findings.Add("$prefix.promotion.target_branch or .target_pr is required") }
        if ([string]::IsNullOrWhiteSpace((Get-PropertyValue $promotion 'status' ''))) { $findings.Add("$prefix.promotion.status is required") }
        $exclusions = @(Get-PropertyValue $bridge 'private_context_exclusions' @())
        if ($exclusions.Count -eq 0) { $findings.Add("$prefix.private_context_exclusions is required") }
        if (@($exclusions | Where-Object { $_ -match 'agent|local|private' }).Count -eq 0) { $findings.Add("$prefix.private_context_exclusions must include local agent-state/private-context paths") }
        $scrubGate = Get-PropertyValue $bridge 'scrub_gate' $null
        if ((Get-PropertyValue $scrubGate 'required' $false) -ne $true) { $findings.Add("$prefix.scrub_gate.required must be true") }
        if ([string]::IsNullOrWhiteSpace((Get-PropertyValue $scrubGate 'status' ''))) { $findings.Add("$prefix.scrub_gate.status is required") }
    }

    if (($role -eq 'product' -or $role -eq 'bridge') -and (Test-Path -LiteralPath (Join-Path $targetFullPath 'local-agent-state')) -and !(Test-Gitignored 'local-agent-state')) {
        $findings.Add('product/bridge repo has local agent-state but it is not ignored or excluded')
    }

    return @($findings | Sort-Object)
}

function Test-SolutionLike {
    param([object]$Metadata)

    $node = Get-PropertyValue $Metadata 'node' $null
    $relationships = Get-PropertyValue $Metadata 'repo_relationships' $null
    return (
        (Get-PropertyValue $node 'kind' '') -eq 'solution' -or
        (Get-PropertyValue $relationships 'role' '') -eq 'solution-control'
    )
}

function Get-NestedProductCandidates {
    $excluded = @('.git', '.sos', '.claude', 'node_modules', 'templates', 'specs', 'docs', 'vault')
    if (!(Test-Path -LiteralPath $targetFullPath)) {
        return @()
    }

    return @(
        Get-ChildItem -LiteralPath $targetFullPath -Directory -Force |
            Where-Object { $excluded -notcontains $_.Name } |
            Where-Object { Test-Path -LiteralPath (Join-Path $_.FullName '.git') } |
            ForEach-Object { $_.Name } |
            Sort-Object
    )
}

function Get-ProductRepoReport {
    param([object]$Metadata)

    $registered = New-Object System.Collections.Generic.List[object]
    $findings = New-Object System.Collections.Generic.List[string]
    $issues = New-Object System.Collections.Generic.List[string]
    $candidates = @(Get-NestedProductCandidates)

    if (!(Test-SolutionLike $Metadata)) {
        return [pscustomobject]@{
            Registered = @()
            Candidates = @()
            Findings = @()
            Issues = @()
            MissingSosCount = 0
        }
    }

    $relationships = Get-PropertyValue $Metadata 'repo_relationships' $null
    $products = @(Get-PropertyValue $relationships 'products' @())

    foreach ($product in $products) {
        $localPath = [string](Get-PropertyValue $product 'local_path' '')
        $label = [string](Get-PropertyValue $product 'id' '')
        if ([string]::IsNullOrWhiteSpace($label)) { $label = [string](Get-PropertyValue $product 'name' '') }
        if ([string]::IsNullOrWhiteSpace($label)) { $label = $localPath }
        if ([string]::IsNullOrWhiteSpace($label)) { $label = '<unnamed product>' }

        if ([string]::IsNullOrWhiteSpace($localPath)) {
            $findings.Add("$label`: remote-only product; no local_path to audit or update")
            continue
        }

        $absolutePath = [System.IO.Path]::GetFullPath((Join-Path $targetFullPath $localPath))
        if (!(Test-Path -LiteralPath $absolutePath)) {
            $message = "$label`: local_path not found ($localPath)"
            $findings.Add($message)
            $issues.Add($message)
            continue
        }

        $currentMetadataPath = Join-Path $absolutePath '.sos\sos.json'
        $legacyMetadataPath = Join-Path $absolutePath '.claude\sos\sos.json'
        $hasCurrentCore = Test-Path -LiteralPath $currentMetadataPath
        $hasLegacySurface = Test-Path -LiteralPath $legacyMetadataPath

        $registered.Add([pscustomobject]@{
            Label = $label
            LocalPath = $localPath
            CurrentCoreInstalled = $hasCurrentCore
            LegacyClaudeSosInstalled = $hasLegacySurface
        })

        if (!$hasCurrentCore) {
            $state = if ($hasLegacySurface) { 'legacy Claude SOS surface exists, current .sos core is missing' } else { 'SOS missing' }
            $message = "$label`: $state at $localPath"
            $findings.Add($message)
            $issues.Add($message)
            continue
        }

        $productMetadata = $null
        try {
            $productMetadata = Get-Content -Raw -LiteralPath $currentMetadataPath | ConvertFrom-Json
        }
        catch {
            $productMetadata = $null
        }
        $version = [string](Get-PropertyValue $productMetadata 'sos_version' 'unknown')
        $findings.Add("$label`: SOS $version installed at $localPath")
    }

    $registeredPaths = @($registered | ForEach-Object { $_.LocalPath.Replace('\', '/').TrimEnd('/') })
    foreach ($candidate in $candidates) {
        $normalized = $candidate.Replace('\', '/').TrimEnd('/')
        if ($registeredPaths -notcontains $normalized) {
            $findings.Add("$candidate`: nested git repo candidate not registered in repo_relationships.products[]")
        }
    }

    return [pscustomobject]@{
        Registered = @($registered.ToArray())
        Candidates = @($candidates)
        Findings = @($findings.ToArray())
        Issues = @($issues.ToArray())
        MissingSosCount = @($registered | Where-Object { $_.CurrentCoreInstalled -ne $true }).Count
    }
}

function Get-UnresolvedMissionControlAppraisals {
    param([object]$Mission)

    $completed = @('accepted', 'rejected', 'merged', 'split', 'parked')
    return @(
        @(Get-PropertyValue $Mission 'proposed_appraisals' @()) |
            Where-Object { $completed -notcontains ((Get-PropertyValue $_ 'status' '').ToString().ToLowerInvariant()) }
    )
}

function Get-MissionControlSourceOfTruthIssueGaps {
    param([object]$Mission)

    return @(
        @(Get-PropertyValue $Mission 'accepted_segments' @()) |
            Where-Object {
                $productIssue = Get-PropertyValue $_ 'product_issue' $null
                $notApplicable = (Get-PropertyValue $_ 'source_of_truth_issue_not_applicable' $false) -eq $true
                $null -eq $productIssue -and !$notApplicable
            }
    )
}

function Get-MissionControlIssues {
    param([object]$Metadata)

    $findings = New-Object System.Collections.Generic.List[string]
    $mission = Get-PropertyValue $Metadata 'mission_control' $null
    if ($null -eq $mission) {
        return @()
    }

    foreach ($field in @('session_name', 'solution_repo')) {
        if (Test-SecretLikeValue (Get-PropertyValue $mission $field '')) { $findings.Add("mission_control.$field contains possible secret/token") }
    }

    $arrayFields = @('product_repos', 'accepted_segments', 'proposed_appraisals', 'allocations', 'shared_terms')
    foreach ($field in $arrayFields) {
        $value = Get-PropertyValue $mission $field @()
        if ($null -ne $value -and !($value -is [System.Array]) -and !($value -is [System.Collections.IEnumerable])) {
            $findings.Add("mission_control.$field must be an array")
        }
    }

    $enabled = (Get-PropertyValue $mission 'enabled' $false) -eq $true
    if ($enabled) {
        if ([string]::IsNullOrWhiteSpace((Get-PropertyValue $mission 'session_name' ''))) { $findings.Add('mission_control.session_name is required when enabled') }
        $controller = Get-PropertyValue $mission 'controller' $null
        if ([string]::IsNullOrWhiteSpace((Get-PropertyValue $controller 'agent' '')) -and [string]::IsNullOrWhiteSpace((Get-PropertyValue $controller 'thread' ''))) { $findings.Add('mission_control.controller.agent or .thread is required when enabled') }
        $handoff = Get-PropertyValue $mission 'handoff' $null
        if ([string]::IsNullOrWhiteSpace((Get-PropertyValue $handoff 'status' ''))) { $findings.Add('mission_control.handoff.status is required when enabled') }
        if ([string]::IsNullOrWhiteSpace((Get-PropertyValue $handoff 'updated_at' ''))) { $findings.Add('mission_control.handoff.updated_at is required when enabled') }

        $relationships = Get-PropertyValue $Metadata 'repo_relationships' $null
        $relationshipProductCount = @(Get-PropertyValue $relationships 'products' @()).Count + @(Get-PropertyValue $relationships 'bridges' @()).Count
        if ($relationshipProductCount -gt 0 -and @(Get-PropertyValue $mission 'product_repos' @()).Count -eq 0) {
            $findings.Add('mission_control.product_repos must record active product repos when repo_relationships has products or bridges')
        }
    }

    $productRepos = @(Get-PropertyValue $mission 'product_repos' @())
    for ($index = 0; $index -lt $productRepos.Count; $index++) {
        $productRepo = $productRepos[$index]
        $prefix = "mission_control.product_repos[$index]"
        if ([string]::IsNullOrWhiteSpace((Get-PropertyValue $productRepo 'id' ''))) { $findings.Add("$prefix.id is required") }
        if ([string]::IsNullOrWhiteSpace((Get-PropertyValue $productRepo 'repo' ''))) { $findings.Add("$prefix.repo is required") }
        if ([string]::IsNullOrWhiteSpace((Get-PropertyValue $productRepo 'visibility' ''))) { $findings.Add("$prefix.visibility is required") }
    }

    $segments = @(Get-PropertyValue $mission 'accepted_segments' @())
    for ($index = 0; $index -lt $segments.Count; $index++) {
        $segment = $segments[$index]
        $prefix = "mission_control.accepted_segments[$index]"
        if ([string]::IsNullOrWhiteSpace((Get-PropertyValue $segment 'id' ''))) { $findings.Add("$prefix.id is required") }
        if ([string]::IsNullOrWhiteSpace((Get-PropertyValue $segment 'name' ''))) { $findings.Add("$prefix.name is required") }
        if ([string]::IsNullOrWhiteSpace((Get-PropertyValue $segment 'status' ''))) { $findings.Add("$prefix.status is required") }
        $routingUnit = Get-PropertyValue $segment 'routing_unit' $null
        if ($null -eq $routingUnit) { $routingUnit = Get-PropertyValue $segment 'workstream' $null }
        $routingUnitNotApplicable = (Get-PropertyValue $segment 'routing_unit_not_applicable' $false) -eq $true
        if ([string]::IsNullOrWhiteSpace((Get-PropertyValue $routingUnit 'number' '')) -and !$routingUnitNotApplicable) { $findings.Add("$prefix.routing_unit.number is required when applicable") }
        if ([string]::IsNullOrWhiteSpace((Get-PropertyValue $routingUnit 'name' '')) -and !$routingUnitNotApplicable) { $findings.Add("$prefix.routing_unit.name is required when applicable") }
        if ([string]::IsNullOrWhiteSpace((Get-PropertyValue $segment 'owner' ''))) { $findings.Add("$prefix.owner is required") }
        $productIssue = Get-PropertyValue $segment 'product_issue' $null
        if ($null -eq $productIssue -and (Get-PropertyValue $segment 'source_of_truth_issue_not_applicable' $false) -ne $true) { $findings.Add("$prefix.product_issue is required or set source_of_truth_issue_not_applicable") }
    }

    $appraisals = @(Get-PropertyValue $mission 'proposed_appraisals' @())
    for ($index = 0; $index -lt $appraisals.Count; $index++) {
        $appraisal = $appraisals[$index]
        $prefix = "mission_control.proposed_appraisals[$index]"
        if ([string]::IsNullOrWhiteSpace((Get-PropertyValue $appraisal 'id' ''))) { $findings.Add("$prefix.id is required") }
        if ([string]::IsNullOrWhiteSpace((Get-PropertyValue $appraisal 'agent' ''))) { $findings.Add("$prefix.agent is required") }
        if ([string]::IsNullOrWhiteSpace((Get-PropertyValue $appraisal 'segment' ''))) { $findings.Add("$prefix.segment is required") }
        if ([string]::IsNullOrWhiteSpace((Get-PropertyValue $appraisal 'status' ''))) { $findings.Add("$prefix.status is required") }
    }

    $allocations = @(Get-PropertyValue $mission 'allocations' @())
    for ($index = 0; $index -lt $allocations.Count; $index++) {
        $allocation = $allocations[$index]
        $prefix = "mission_control.allocations[$index]"
        $repoRole = Get-PropertyValue $allocation 'repo_role' ''
        if ([string]::IsNullOrWhiteSpace((Get-PropertyValue $allocation 'segment_id' ''))) { $findings.Add("$prefix.segment_id is required") }
        if ([string]::IsNullOrWhiteSpace($repoRole)) { $findings.Add("$prefix.repo_role is required") } elseif (@('solution-control', 'product', 'bridge') -notcontains $repoRole) { $findings.Add("$prefix.repo_role has invalid value `"$repoRole`"") }
        if ([string]::IsNullOrWhiteSpace((Get-PropertyValue $allocation 'branch' '')) -and [string]::IsNullOrWhiteSpace((Get-PropertyValue $allocation 'worktree' ''))) { $findings.Add("$prefix.branch or .worktree is required") }
        $promotion = Get-PropertyValue $allocation 'promotion' $null
        if ([string]::IsNullOrWhiteSpace((Get-PropertyValue $promotion 'status' ''))) { $findings.Add("$prefix.promotion.status is required") }
        if ([string]::IsNullOrWhiteSpace((Get-PropertyValue $allocation 'verification_status' ''))) { $findings.Add("$prefix.verification_status is required") }
        if ($null -eq (Get-PropertyValue $allocation 'allowed_actions' $null)) { $findings.Add("$prefix.allowed_actions is required") }
        $exclusions = @(Get-PropertyValue $allocation 'private_context_exclusions' @())
        if ($exclusions.Count -eq 0) { $findings.Add("$prefix.private_context_exclusions is required") }
        if (($repoRole -eq 'product' -or $repoRole -eq 'bridge') -and @($exclusions | Where-Object { $_ -match 'agent|local|private' }).Count -eq 0) { $findings.Add("$prefix.private_context_exclusions must include local agent-state/private-context paths for product or bridge work") }
    }

    return @($findings | Sort-Object)
}

$earlyMetadataPath = Join-Path $targetFullPath '.sos\sos.json'
if (!(Test-Path -LiteralPath $earlyMetadataPath)) {
    $earlyMetadataPath = Join-Path $targetFullPath '.claude\sos\sos.json'
}
$earlyMetadata = $null
if (Test-Path -LiteralPath $earlyMetadataPath) {
    try {
        $earlyMetadata = Get-Content -Raw -LiteralPath $earlyMetadataPath | ConvertFrom-Json
    }
    catch {
        $earlyMetadata = $null
    }
}
$earlyNodeKind = Get-PropertyValue (Get-PropertyValue $earlyMetadata 'node' $null) 'kind' 'project'

$requiredFiles = @(
    'CLAUDE.md',
    'AGENTS.md',
    '.claude\PM.md',
    '.claude\STONE.md',
    '.claude\ACTORS.md',
    '.claude\TOOLS.md',
    '.claude\WORKFLOW.md',
    '.claude\skills\sos\SKILL.md',
    '.claude\commands\sos\assistant.md',
    '.claude\commands\sos\help.md',
    '.claude\commands\sos\about.md',
    '.claude\commands\sos\init.md',
    '.claude\commands\sos\summary.md',
    '.claude\commands\sos\audit.md',
    '.claude\commands\sos\tools.md',
    '.claude\commands\sos\ingest.md',
    '.claude\commands\sos\migrate.md',
    '.claude\commands\sos\vault-process.md',
    '.claude\commands\sos\vault-summary.md',
    '.claude\commands\sos\archive.md',
    '.claude\commands\sos\unarchive.md',
    '.claude\commands\sos\context-export.md',
    '.claude\commands\sos\context-import.md',
    '.claude\commands\sos\session-close.md',
    '.claude\sos\sos.json',
    '.claude\sos\VERSION.md',
    '.claude\sos\COMMANDS.md',
    '.claude\sos\ASSISTANT.md',
    '.claude\sos\SOS-VISUAL.html',
    '.claude\sos\SCHEMA.md',
    '.claude\sos\TOOLKITS.md',
    '.claude\sos\template\concept-binding.md',
    '.claude\sos\scripts\README.md',
    '.claude\sos\scripts\sos-summary.ps1',
    '.claude\sos\scripts\sos-audit.ps1',
    '.claude\sos\scripts\sos-migrate-assess.ps1',
    '.claude\sos\export\SOS-BUILDER.md',
    '.claude\sos\export\SOS-INSTALL.md'
)

$requiredDirs = @(
    '.claude\sos',
    '.claude\sos\scripts',
    '.claude\sos\export',
    '.claude\commands\sos'
)

if ($earlyNodeKind -ne 'solution') {
    $requiredFiles += @(
        'docs\projecting\README.md',
        'docs\projecting\plan.md',
        'docs\projecting\phases.md',
        'docs\projecting\workstreams.md',
        'docs\projecting\status.md',
        'docs\projecting\risks.md',
        'specs\README.md',
        '.sos\frameworks\bridge-mode\README.md',
        '.sos\frameworks\mission-control\README.md'
    )
    $requiredDirs += @(
        'docs\projecting',
        'specs',
        '.sos\frameworks\bridge-mode',
        '.sos\frameworks\mission-control'
    )
}

$missingFiles = @($requiredFiles | Where-Object { !(Test-RelativePath $_) })
$missingDirs = @($requiredDirs | Where-Object { !(Test-RelativePath $_) })

$pmRequiredReferences = @(
    '.sos\context\STONE.md',
    '.sos\context\ACTORS.md',
    '.sos\context\TOOLS.md',
    '.sos\context\WORKFLOW.md',
    '.claude\sos'
)

if ($earlyNodeKind -ne 'solution') {
    $pmRequiredReferences += @(
        'docs\projecting',
        'specs'
    )
}

$adapterRequiredReferences = @{
    'CLAUDE.md' = @('.sos\context\PM.md')
    'AGENTS.md' = @('.sos\context\PM.md', '.claude\sos\COMMANDS.md')
}

$canonicalPmPath = if (Test-RelativePath '.sos\context\PM.md') { '.sos\context\PM.md' } else { '.claude\PM.md' }
$pmPath = Join-Path $targetFullPath $canonicalPmPath
$pmContent = Get-TextContent $pmPath
$missingPmReferences = @(
    $pmRequiredReferences |
        Where-Object { !(Test-ContentReference $pmContent $_) }
)

$missingAdapterDelegation = New-Object System.Collections.Generic.List[string]

foreach ($adapterPath in $adapterRequiredReferences.Keys) {
    $adapterFullPath = Join-Path $targetFullPath $adapterPath
    $adapterContent = Get-TextContent $adapterFullPath

    foreach ($requiredReference in $adapterRequiredReferences[$adapterPath]) {
        if (!(Test-ContentReference $adapterContent $requiredReference)) {
            $missingAdapterDelegation.Add("$adapterPath -> $requiredReference")
        }
    }
}

$unreachableSurfacePaths = New-Object System.Collections.Generic.List[string]

foreach ($adapterPath in $adapterRequiredReferences.Keys) {
    $adapterFullPath = Join-Path $targetFullPath $adapterPath
    $adapterContent = Get-TextContent $adapterFullPath

    if (!(Test-ContentReference $adapterContent $canonicalPmPath)) {
        $unreachableSurfacePaths.Add("$adapterPath -> $canonicalPmPath")
        continue
    }

    foreach ($missingPmReference in $missingPmReferences) {
        $unreachableSurfacePaths.Add("$adapterPath -> $canonicalPmPath -> $missingPmReference")
    }
}

$uniqueUnreachableSurfacePaths = @($unreachableSurfacePaths | Sort-Object -Unique)

$metadataFiles = New-Object System.Collections.Generic.List[string]

foreach ($relativePath in @('AGENTS.md', 'CLAUDE.md')) {
    $path = Join-Path $targetFullPath $relativePath
    if (Test-Path -LiteralPath $path) {
        $metadataFiles.Add($path)
    }
}

foreach ($relativeDir in @('docs\design', 'docs\projecting', 'vault\wiki', 'templates\core')) {
    $dir = Join-Path $targetFullPath $relativeDir
    if (Test-Path -LiteralPath $dir) {
        Get-ChildItem -LiteralPath $dir -Recurse -Force -File -Filter '*.md' |
            ForEach-Object { $metadataFiles.Add($_.FullName) }
    }
}

foreach ($relativePath in @(
    '.claude\PM.md',
    '.claude\STONE.md',
    '.claude\ACTORS.md',
    '.claude\TOOLS.md',
    '.claude\WORKFLOW.md',
    '.claude\skills\sos\SKILL.md'
)) {
    $path = Join-Path $targetFullPath $relativePath
    if (Test-Path -LiteralPath $path) {
        $metadataFiles.Add($path)
    }
}

$sosDir = Join-Path $targetFullPath '.claude\sos'
if (Test-Path -LiteralPath $sosDir) {
    Get-ChildItem -LiteralPath $sosDir -Recurse -Force -File -Filter '*.md' |
        ForEach-Object { $metadataFiles.Add($_.FullName) }
}

$sosCommandsDir = Join-Path $targetFullPath '.claude\commands\sos'
if (Test-Path -LiteralPath $sosCommandsDir) {
    Get-ChildItem -LiteralPath $sosCommandsDir -Recurse -Force -File -Filter '*.md' |
        ForEach-Object { $metadataFiles.Add($_.FullName) }
}

foreach ($relativePath in @(
    'vault\triage\README.md',
    'vault\triage\_manifest.md',
    'vault\wiki\_manifest.md',
    'vault\archive\README.md',
    'vault\archive\_manifest.md',
    'vault\outbox\README.md',
    'vault\outbox\_manifest.md'
)) {
    $path = Join-Path $targetFullPath $relativePath
    if (Test-Path -LiteralPath $path) {
        $metadataFiles.Add($path)
    }
}

$uniqueMetadataFiles = @($metadataFiles | Sort-Object -Unique)
$missingMetadata = @(
    $uniqueMetadataFiles |
        Where-Object { !(Test-Frontmatter $_) } |
        ForEach-Object { Get-RelativePath $_ }
)

$missingActorsAliasColumns = @(Get-MissingActorsAliasColumns)
$reservedVaultRegistryPaths = @(Get-ReservedVaultRegistryPaths)
$unregisteredSemanticCandidates = @(Get-UnregisteredSemanticCandidates)
$missingArchiveManifestColumns = @(Get-MissingArchiveManifestColumns)
$unindexedArchiveItems = @(Get-UnindexedArchiveItems)
$looseArchiveCandidates = @(Get-LooseArchiveCandidates)
$bridgeModeIssues = @(Get-BridgeModeIssues $earlyMetadata)
$productRepoReport = Get-ProductRepoReport $earlyMetadata
$missionControlIssues = @(Get-MissionControlIssues $earlyMetadata)
$missionControl = Get-PropertyValue $earlyMetadata 'mission_control' $null

$runningHelperVersion = Get-RunningHelperVersion
$projectSosVersion = ''
$projectTemplateVersion = ''
$projectVersionRelation = if ((Test-RelativePath '.sos\sos.json') -or (Test-RelativePath '.claude\sos\sos.json')) { 'project-version-missing' } else { 'not-installed' }
$versionWarnings = New-Object System.Collections.Generic.List[string]
$sosJsonPath = Join-Path $targetFullPath '.sos\sos.json'
if (!(Test-Path -LiteralPath $sosJsonPath)) {
    $sosJsonPath = Join-Path $targetFullPath '.claude\sos\sos.json'
}

if (Test-Path -LiteralPath $sosJsonPath) {
    try {
        $metadata = Get-Content -Raw -LiteralPath $sosJsonPath | ConvertFrom-Json
        $projectSosVersion = if ($metadata.sos_version) { $metadata.sos_version } else { '' }
        $projectTemplateVersion = if ($metadata.template_version) { $metadata.template_version } else { '' }

        if ($projectSosVersion) {
            $comparison = Compare-SosVersion $projectSosVersion $runningHelperVersion
            if ($null -eq $comparison) {
                $projectVersionRelation = 'unknown'
            }
            elseif ($comparison -eq 0) {
                $projectVersionRelation = 'same'
            }
            elseif ($comparison -gt 0) {
                $projectVersionRelation = 'project-newer-than-cli'
                $versionWarnings.Add("project SOS $projectSosVersion is newer than running helper $runningHelperVersion; write commands must not run")
            }
            else {
                $projectVersionRelation = 'project-older-than-cli'
            }
        }
        else {
            $versionWarnings.Add('project has SOS metadata but no sos_version; write commands must not run')
        }
    }
    catch {
        $projectVersionRelation = 'metadata-unreadable'
        $versionWarnings.Add('project has SOS metadata but it could not be read; write commands must not run')
    }
}

$status = if (
    $missingFiles.Count -eq 0 -and
    $missingDirs.Count -eq 0 -and
    $missingMetadata.Count -eq 0 -and
    $missingPmReferences.Count -eq 0 -and
    $missingAdapterDelegation.Count -eq 0 -and
    $uniqueUnreachableSurfacePaths.Count -eq 0 -and
    $missingActorsAliasColumns.Count -eq 0 -and
    $reservedVaultRegistryPaths.Count -eq 0 -and
    $missingArchiveManifestColumns.Count -eq 0 -and
    $unindexedArchiveItems.Count -eq 0 -and
    $bridgeModeIssues.Count -eq 0 -and
    $productRepoReport.Issues.Count -eq 0 -and
    $missionControlIssues.Count -eq 0 -and
    $versionWarnings.Count -eq 0
) {
    'healthy'
}
else {
    'attention'
}

[pscustomobject]@{
    Status = $status
    TargetPath = $targetFullPath
    RunningHelperVersion = $runningHelperVersion
    ProjectSosVersion = $projectSosVersion
    ProjectTemplateVersion = $projectTemplateVersion
    ProjectVersionRelation = $projectVersionRelation
    VersionWarningCount = $versionWarnings.Count
    MissingFileCount = $missingFiles.Count
    MissingDirCount = $missingDirs.Count
    MetadataFileCount = $uniqueMetadataFiles.Count
    MissingMetadataCount = $missingMetadata.Count
    MissingPmReferenceCount = $missingPmReferences.Count
    MissingAdapterDelegationCount = $missingAdapterDelegation.Count
    UnreachableSurfacePathCount = $uniqueUnreachableSurfacePaths.Count
    MissingActorsAliasColumnCount = $missingActorsAliasColumns.Count
    ReservedVaultRegistryCount = $reservedVaultRegistryPaths.Count
    UnregisteredSemanticCandidateCount = $unregisteredSemanticCandidates.Count
    MissingArchiveManifestColumnCount = $missingArchiveManifestColumns.Count
    UnindexedArchiveItemCount = $unindexedArchiveItems.Count
    LooseArchiveCandidateCount = $looseArchiveCandidates.Count
    BridgeModeIssueCount = $bridgeModeIssues.Count
    ProductRepoCount = $productRepoReport.Registered.Count
    ProductRepoMissingSosCount = $productRepoReport.MissingSosCount
    ProductRepoIssueCount = $productRepoReport.Issues.Count
    ProductRepoCandidateCount = $productRepoReport.Candidates.Count
    MissionControlEnabled = (Get-PropertyValue $missionControl 'enabled' $false) -eq $true
    MissionControlAcceptedSegmentCount = @(Get-PropertyValue $missionControl 'accepted_segments' @()).Count
    MissionControlProposedAppraisalCount = @(Get-PropertyValue $missionControl 'proposed_appraisals' @()).Count
    MissionControlUnresolvedAppraisalCount = @(Get-UnresolvedMissionControlAppraisals $missionControl).Count
    MissionControlAllocationCount = @(Get-PropertyValue $missionControl 'allocations' @()).Count
    MissionControlSourceOfTruthIssueGapCount = @(Get-MissionControlSourceOfTruthIssueGaps $missionControl).Count
    MissionControlIssueCount = $missionControlIssues.Count
}

if ($versionWarnings.Count -gt 0) {
    "`nVersion warnings:"
    $versionWarnings | Sort-Object
}

if ($missingFiles.Count -gt 0) {
    "`nMissing files:"
    $missingFiles | Sort-Object
}

if ($missingDirs.Count -gt 0) {
    "`nMissing directories:"
    $missingDirs | Sort-Object
}

if ($missingMetadata.Count -gt 0) {
    "`nMissing frontmatter:"
    $missingMetadata | Sort-Object
}

if ($missingPmReferences.Count -gt 0) {
    "`nMissing PM references:"
    $missingPmReferences | Sort-Object
}

if ($missingAdapterDelegation.Count -gt 0) {
    "`nMissing adapter delegation:"
    $missingAdapterDelegation | Sort-Object
}

if ($uniqueUnreachableSurfacePaths.Count -gt 0) {
    "`nUnreachable SOS surface paths:"
    $uniqueUnreachableSurfacePaths | Sort-Object
}

if ($missingActorsAliasColumns.Count -gt 0) {
    "`nMissing ACTORS alias columns:"
    $missingActorsAliasColumns | Sort-Object
}

if ($reservedVaultRegistryPaths.Count -gt 0) {
    "`nReserved vault actor registries:"
    $reservedVaultRegistryPaths | Sort-Object
}

if ($unregisteredSemanticCandidates.Count -gt 0) {
    "`nUnregistered actor/concept candidates:"
    $unregisteredSemanticCandidates | Sort-Object
}

if ($missingArchiveManifestColumns.Count -gt 0) {
    "`nMissing archive manifest columns:"
    $missingArchiveManifestColumns | Sort-Object
}

if ($unindexedArchiveItems.Count -gt 0) {
    "`nUnindexed archive items:"
    $unindexedArchiveItems | Sort-Object
}

if ($looseArchiveCandidates.Count -gt 0) {
    "`nLoose archive candidates:"
    $looseArchiveCandidates | Sort-Object
}

if ($bridgeModeIssues.Count -gt 0) {
    "`nBridge mode issues:"
    $bridgeModeIssues | Sort-Object
}

if ($productRepoReport.Findings.Count -gt 0) {
    "`nProduct repo SOS state:"
    $productRepoReport.Findings | Sort-Object
}

if ($missionControlIssues.Count -gt 0) {
    "`nMission Control issues:"
    $missionControlIssues | Sort-Object
}
