$content = Get-Content 'c:\Users\hp\solar recruitment\app.js' -Raw
$new_func = @"
function viewApplication(id) {
    window.location.href = \`application-detail.html?id=\${id}\`;
}
window.viewApplication = viewApplication;
"@

# Regex replacement
# Match from function viewApplication to window.viewApplication = viewApplication;
# (?s) includes newline in .*
$content = $content -replace "(?s)function viewApplication\(id\)\s*\{.*?window\.viewApplication\s*=\s*viewApplication;", $new_func

$content | Out-File 'c:\Users\hp\solar recruitment\app.js' -Encoding utf8
Write-Output "Successfully updated app.js with Powershell"
