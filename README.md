# Synergia Event Booking API

Basic REST API using Node.js and Express with an in-memory array.

## Run

```bash
npm start
# or set a custom port
# PowerShell:
# $env:PORT=4000; npm start
```

## Endpoints

- GET `/api/bookings` – Get all event bookings
- POST `/api/bookings` – Create a new booking
- GET `/api/bookings/:id` – Get booking by ID
- PUT `/api/bookings/:id` – Update participant details
- DELETE `/api/bookings/:id` – Cancel a booking

### Sample Requests (PowerShell)

Create a booking:
```powershell
$body = @{ name = "Ada Lovelace"; email = "ada@example.com"; event = "Synergia 2025"; ticketType = "VIP" } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri "http://localhost:3000/api/bookings" -ContentType 'application/json' -Body $body
```

List all bookings:
```powershell
Invoke-RestMethod -Method Get -Uri "http://localhost:3000/api/bookings"
```

Get one booking:
```powershell
Invoke-RestMethod -Method Get -Uri "http://localhost:3000/api/bookings/1"
```

Update a booking:
```powershell
$update = @{ ticketType = "General" } | ConvertTo-Json
Invoke-RestMethod -Method Put -Uri "http://localhost:3000/api/bookings/1" -ContentType 'application/json' -Body $update
```

Delete a booking:
```powershell
Invoke-RestMethod -Method Delete -Uri "http://localhost:3000/api/bookings/1"
```
