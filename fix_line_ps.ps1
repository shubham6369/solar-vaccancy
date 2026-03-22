$lines = Get-Content 'c:\Users\hp\solar recruitment\app.js'

if ($lines[352] -match 'viewApplication') {
    # Line 354 is index 353
    $lines[353] = '    window.location.href = `application-detail.html?id=${id}`;'
    $lines | Out-File 'c:\Users\hp\solar recruitment\app.js' -Encoding utf8
    Write-Output "Successfully updated line 354"
} else {
    Write-Output "Mismatch index 352: $($lines[352])"
}
