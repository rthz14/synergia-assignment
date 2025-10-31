# Synergia Event Booking API

Node.js + Express REST API backed by MongoDB (via Mongoose).

## Setup

1) Install deps:
```bash
npm install
```

2) Configure environment variables:
- Create a file named `.env` in the project root with:
```bash
MONGODB_URI=mongodb://localhost:27017/synergia
PORT=3000
```

3) Run the server:
```bash
npm start
# PowerShell (custom port):
# $env:PORT=4000; npm start
```

## Endpoints

- GET `/api/bookings` – List bookings (supports `page`, `limit`, `event`, `email`)
- POST `/api/bookings` – Create booking (requires `name`, `email`, `event`)
- GET `/api/bookings/:id` – Get by MongoDB ObjectId
- PUT `/api/bookings/:id` – Update booking (any of `name`, `email`, `event`, `ticketType`)
- DELETE `/api/bookings/:id` – Delete/cancel booking
- GET `/api/bookings/search?email=xyz` – Search by email
- GET `/api/bookings/filter?event=Synergia` – Filter by event

### Sample Requests (PowerShell)

Create a booking:
```powershell
$body = @{ name = "Ada Lovelace"; email = "ada@example.com"; event = "Synergia 2025"; ticketType = "VIP" } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri "http://localhost:3000/api/bookings" -ContentType 'application/json' -Body $body
```

List bookings (first page):
```powershell
Invoke-RestMethod -Method Get -Uri "http://localhost:3000/api/bookings?page=1&limit=10"
```

Search by email:
```powershell
Invoke-RestMethod -Method Get -Uri "http://localhost:3000/api/bookings/search?email=ada@example.com"
```

Filter by event:
```powershell
Invoke-RestMethod -Method Get -Uri "http://localhost:3000/api/bookings/filter?event=Synergia 2025"
```

Get one booking:
```powershell
Invoke-RestMethod -Method Get -Uri "http://localhost:3000/api/bookings/<ObjectId>"
```

Update a booking:
```powershell
$update = @{ ticketType = "General" } | ConvertTo-Json
Invoke-RestMethod -Method Put -Uri "http://localhost:3000/api/bookings/<ObjectId>" -ContentType 'application/json' -Body $update
```

Delete a booking:
```powershell
Invoke-RestMethod -Method Delete -Uri "http://localhost:3000/api/bookings/<ObjectId>"
```
