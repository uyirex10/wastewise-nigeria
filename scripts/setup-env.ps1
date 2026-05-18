param(
  [switch]$EmailOnly,
  [switch]$DatabaseOnly,
  [switch]$PaymentsOnly,
  [switch]$CloudinaryOnly
)

$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$backendEnv = Join-Path $root "backend\.env"
$frontendEnv = Join-Path $root "frontend\.env"

function Set-EnvValue {
  param(
    [string]$Path,
    [string]$Key,
    [string]$Value,
    [switch]$Quote
  )

  if (!(Test-Path $Path)) {
    New-Item -ItemType File -Path $Path -Force | Out-Null
  }

  $lineValue = if ($Quote) { '"' + $Value + '"' } else { $Value }
  $line = "$Key=$lineValue"
  $content = Get-Content $Path -ErrorAction SilentlyContinue

  if ($content -match "^$Key=") {
    $content = $content -replace "^$Key=.*", $line
  } else {
    $content += $line
  }

  Set-Content -Path $Path -Value $content
}

function Read-Required {
  param([string]$Prompt)
  do {
    $value = Read-Host $Prompt
    if ([string]::IsNullOrWhiteSpace($value)) {
      Write-Host "This value is required." -ForegroundColor Yellow
    }
  } while ([string]::IsNullOrWhiteSpace($value))
  return $value.Trim()
}

function Read-NoSpaces {
  param(
    [string]$Prompt,
    [string]$Default
  )

  do {
    $value = Read-Host $Prompt
    if ([string]::IsNullOrWhiteSpace($value) -and ![string]::IsNullOrWhiteSpace($Default)) {
      $value = $Default
    }

    if ($value -match "\s") {
      Write-Host "This value cannot contain spaces. Type only the username or database name." -ForegroundColor Yellow
      $value = ""
    }
  } while ([string]::IsNullOrWhiteSpace($value))

  return $value.Trim()
}

function Configure-Database {
  Write-Host "`nDatabase setup" -ForegroundColor Green
  $dbUser = Read-NoSpaces "PostgreSQL username [postgres]" "postgres"
  $dbPassword = Read-Required "PostgreSQL password"
  $dbName = Read-NoSpaces "Database name [wastewise_nigeria]" "wastewise_nigeria"

  $encodedPassword = [uri]::EscapeDataString($dbPassword)
  $databaseUrl = "postgresql://$dbUser`:$encodedPassword@localhost:5432/$dbName`?schema=public"
  Set-EnvValue -Path $backendEnv -Key "DATABASE_URL" -Value $databaseUrl -Quote
}

function Configure-Email {
  Write-Host "`nEmail setup" -ForegroundColor Green
  Write-Host "For Gmail, use a Google App Password, not your normal Gmail password." -ForegroundColor Yellow
  do {
    $emailUser = Read-Required "Gmail address"
    if ($emailUser -notmatch "^[^@\s]+@[^@\s]+\.[^@\s]+$") {
      Write-Host "That does not look like an email address. Example: yourname@gmail.com" -ForegroundColor Yellow
      $emailUser = ""
    }
  } while ([string]::IsNullOrWhiteSpace($emailUser))
  $emailPass = Read-Required "Gmail app password"

  Set-EnvValue -Path $backendEnv -Key "EMAIL_HOST" -Value "smtp.gmail.com" -Quote
  Set-EnvValue -Path $backendEnv -Key "EMAIL_PORT" -Value "587"
  Set-EnvValue -Path $backendEnv -Key "EMAIL_USER" -Value $emailUser -Quote
  Set-EnvValue -Path $backendEnv -Key "EMAIL_PASS" -Value $emailPass -Quote
  Set-EnvValue -Path $backendEnv -Key "EMAIL_FROM" -Value "WasteWise Nigeria <$emailUser>" -Quote
}

function Configure-Payments {
  Write-Host "`nPaystack setup" -ForegroundColor Green
  $publicKey = Read-Host "Paystack test public key, starts with pk_test"
  $secretKey = Read-Host "Paystack test secret key, starts with sk_test"
  if (![string]::IsNullOrWhiteSpace($publicKey)) {
    Set-EnvValue -Path $backendEnv -Key "PAYSTACK_PUBLIC_KEY" -Value $publicKey -Quote
    Set-EnvValue -Path $frontendEnv -Key "VITE_PAYSTACK_PUBLIC_KEY" -Value $publicKey
  }
  if (![string]::IsNullOrWhiteSpace($secretKey)) {
    Set-EnvValue -Path $backendEnv -Key "PAYSTACK_SECRET_KEY" -Value $secretKey -Quote
  }
  Set-EnvValue -Path $backendEnv -Key "PAYSTACK_WEBHOOK_SECRET" -Value "portfolio-test-webhook-secret" -Quote
}

function Configure-Cloudinary {
  Write-Host "`nCloudinary setup" -ForegroundColor Green
  $cloudName = Read-Host "Cloudinary cloud name"
  $apiKey = Read-Host "Cloudinary API key"
  $apiSecret = Read-Host "Cloudinary API secret"
  if (![string]::IsNullOrWhiteSpace($cloudName)) { Set-EnvValue -Path $backendEnv -Key "CLOUDINARY_CLOUD_NAME" -Value $cloudName -Quote }
  if (![string]::IsNullOrWhiteSpace($apiKey)) { Set-EnvValue -Path $backendEnv -Key "CLOUDINARY_API_KEY" -Value $apiKey -Quote }
  if (![string]::IsNullOrWhiteSpace($apiSecret)) { Set-EnvValue -Path $backendEnv -Key "CLOUDINARY_API_SECRET" -Value $apiSecret -Quote }
}

if ($DatabaseOnly) {
  Configure-Database
} elseif ($EmailOnly) {
  Configure-Email
} elseif ($PaymentsOnly) {
  Configure-Payments
} elseif ($CloudinaryOnly) {
  Configure-Cloudinary
} else {
  Configure-Database
  Configure-Email
  Configure-Payments
  Configure-Cloudinary
}

Set-EnvValue -Path $backendEnv -Key "CLIENT_URL" -Value "http://localhost:5173" -Quote
Set-EnvValue -Path $backendEnv -Key "SERVER_PORT" -Value "5000"
Set-EnvValue -Path $frontendEnv -Key "VITE_API_URL" -Value "http://localhost:5000/api"
Set-EnvValue -Path $frontendEnv -Key "VITE_SOCKET_URL" -Value "http://localhost:5000"
Set-EnvValue -Path $frontendEnv -Key "VITE_WHATSAPP_NUMBER" -Value "2348168671730"

Write-Host "`nEnvironment files updated." -ForegroundColor Green
Write-Host "Restart the app with: npm run dev" -ForegroundColor Cyan
