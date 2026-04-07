# Verification Script for Authentication Fix
Set-StrictMode -Version Latest

$baseUrl = "http://localhost:8080/api/auth"

Write-Output "--- Testing Login with Admin Credentials ---"
$adminBody = @{
    email = "admin@gmail.com"
    password = "admin123"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "$baseUrl/login" -Method Post -Body $adminBody -ContentType "application/json"
    $tokenDisplay = if ($response.token.Length -gt 20) { $response.token.Substring(0, 20) } else { $response.token }
    Write-Output "Success! Token received: $tokenDisplay..."
    Write-Output "User role: $($response.role)"
} catch {
    Write-Output "Failed to login admin: $($PSItem.Exception.Message)"
}

Write-Output "`n--- Testing Login with Invalid Credentials ---"
$invalidBody = @{
    email    = "admin@gmail.com"
    password = "wrongpassword"
} | ConvertTo-Json

try {
    $null = Invoke-RestMethod -Uri "$baseUrl/login" -Method Post -Body $invalidBody -ContentType "application/json"
    Write-Output "Error: Successfully logged in with WRONG password!"
} catch {
    $err = $PSItem.Exception.Response
    if ($err -and $err.StatusCode -eq [System.Net.HttpStatusCode]::Unauthorized) {
        Write-Output "Success: Correctly rejected invalid credentials with 401 Unauthorized"
        $errMsgStream = $err.GetResponseStream()
        $reader = [System.IO.StreamReader]::new($errMsgStream)
        Write-Output "Error message: $($reader.ReadToEnd())"
    } elseif ($err) {
        Write-Output "Unexpected error: $($err.StatusCode)"
    } else {
        Write-Output "An unexpected error occurred: $($PSItem.Exception.Message)"
    }
}
