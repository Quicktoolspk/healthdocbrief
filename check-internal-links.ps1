param(
  [string]$RepositoryRoot = $PSScriptRoot
)

$root = (Resolve-Path -LiteralPath $RepositoryRoot).Path.TrimEnd('\')
$siteHosts = @('healthdocbrief.com', 'www.healthdocbrief.com')
$htmlFiles = Get-ChildItem -LiteralPath $root -Recurse -File -Filter '*.html' -Force
$broken = New-Object 'System.Collections.Generic.List[string]'
$checked = 0

function Get-AttributeValue([string]$Tag, [string]$Name) {
  $pattern = '(?is)(?<![\w:-])' + [regex]::Escape($Name) + '\s*=\s*(?:"([^"]*)"|''([^'']*)''|([^\s>]+))'
  $match = [regex]::Match($Tag, $pattern)
  if (-not $match.Success) {
    return $null
  }

  foreach ($group in 1..3) {
    if ($match.Groups[$group].Success) {
      return [System.Net.WebUtility]::HtmlDecode($match.Groups[$group].Value)
    }
  }

  return $null
}

foreach ($file in $htmlFiles) {
  $html = [IO.File]::ReadAllText($file.FullName)
  $tags = [regex]::Matches($html, '(?is)<[a-z][^>]*>')
  $relativePath = $file.FullName.Substring($root.Length + 1).Replace('\', '/')
  $documentUri = [Uri]('https://www.healthdocbrief.com/' + $relativePath)
  $baseHref = $null

  foreach ($tagMatch in $tags) {
    if ($tagMatch.Value -match '(?is)^<base\b') {
      $baseHref = Get-AttributeValue $tagMatch.Value 'href'
      if ($baseHref) {
        break
      }
    }
  }

  $baseUri = $documentUri
  if ($baseHref) {
    $baseUri = [Uri]::new($documentUri, $baseHref)
  }

  foreach ($tagMatch in $tags) {
    $tag = $tagMatch.Value
    $tagName = [regex]::Match($tag, '(?is)^<([a-z][\w:-]*)').Groups[1].Value.ToLowerInvariant()
    $referenceBase = $baseUri
    if ($tagName -eq 'base') {
      $referenceBase = $documentUri
    }

    foreach ($attribute in @('href', 'src')) {
      $value = Get-AttributeValue $tag $attribute
      if ($null -eq $value) {
        continue
      }

      $value = $value.Trim()
      try {
        $targetUri = [Uri]::new($referenceBase, $value)
      } catch [System.UriFormatException] {
        $broken.Add(('{0}: {1}={2} (invalid URL)' -f $relativePath, $attribute, $value))
        continue
      }

      if ($targetUri.Scheme -notin @('http', 'https') -or $targetUri.Host.ToLowerInvariant() -notin $siteHosts) {
        continue
      }

      $checked++
      $urlPath = [Uri]::UnescapeDataString($targetUri.AbsolutePath)
      $relativeTarget = $urlPath.TrimStart('/').Replace('/', '\')
      $targetPath = Join-Path $root $relativeTarget

      if ($targetUri.AbsolutePath.EndsWith('/') -or (Test-Path -LiteralPath $targetPath -PathType Container)) {
        $targetPath = Join-Path $targetPath 'index.html'
      }

      if (-not (Test-Path -LiteralPath $targetPath -PathType Leaf)) {
        $broken.Add(('{0}: {1}={2} -> {3}' -f $relativePath, $attribute, $value, $targetPath))
      }
    }
  }
}

Write-Output ('HTML files scanned: {0}' -f $htmlFiles.Count)
Write-Output ('Internal href/src targets checked: {0}' -f $checked)

if ($broken.Count -gt 0) {
  Write-Output ('Broken targets: {0}' -f $broken.Count)
  $broken
  exit 1
}

Write-Output 'Broken internal href/src targets: 0'
