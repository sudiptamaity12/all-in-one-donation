$ErrorActionPreference = 'Stop'

# Login as a donor
$body = @{ username = "sudipta"; password = "password" } | ConvertTo-Json
$response = Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/users/login/" -Method Post -Body $body -ContentType "application/json"
$token = $response.access

if (-not $token) {
    Write-Output "Failed to login"
    exit
}

# Try GET
$headers = @{ Authorization = "Bearer $token" }
Write-Output "Testing GET..."
try {
    $getRes = Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/conversations/?donation=4" -Method Get -Headers $headers
    Write-Output "GET Success!"
} catch {
    Write-Output "GET Failed: $_"
}

# Try POST
$postBody = @{ donation = 4 } | ConvertTo-Json
Write-Output "Testing POST..."
try {
    $postRes = Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/conversations/" -Method Post -Body $postBody -ContentType "application/json" -Headers $headers
    Write-Output "POST Success!"
} catch {
    Write-Output "POST Failed: $_"
    
    # Extract response body if available
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $errBody = $reader.ReadToEnd()
        Write-Output "POST Error Body: $errBody"
    }
}
