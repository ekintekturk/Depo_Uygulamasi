# Depo Uygulaması – Warehouse & Inventory Management System

A full-stack web application for tracking stock, stock requests and asset assignments in an institutional warehouse. The idea came from the inventory processes I observed during my software development internship at the T.R. Ministry of Family and Social Services.

> This is a personal project. It is not an official system of the Ministry.

## Features

- **Products and categories** with a warehouse location for each product (aisle / shelf / bin)
- **Stock intake and stock movement log**
- **Stock requests:** staff submit requests; supervisors can approve, reject or forward them; staff can cancel their own pending requests
- **Asset assignments (zimmet):** items assigned to personnel and returned
- **Role-based access** with JWT: `Admin`, `Supervisor`, `User`
- **Personnel management:** admins add and update staff and can set a temporary password; users change their own password
- **Profanity filter** on free-text fields before they reach the database
- **Dashboard** with charts
- **Turkish / English** interface

## Tech stack

| Layer | Technologies |
|---|---|
| Backend | C#, .NET 8, ASP.NET Core Web API, Entity Framework Core |
| Database | PostgreSQL |
| Auth | JWT bearer tokens, HMAC-salted password hashes |
| Frontend | React, Vite, Bootstrap, Recharts |
| DevOps | Docker, GitHub Actions |

## Architecture

N-tier structure following Clean Architecture ideas:

```
Entities      → domain entities and DTOs
DataAccess    → EF Core DbContext, migrations, repositories
Core          → generic repository base, result types, hashing and token helpers
Business      → services and business rules
Bakanlik.API  → REST controllers, auth and dependency injection setup
BakanlikUI    → React single-page application
```

## Running locally

**Requirements:** .NET 8 SDK, Node.js, PostgreSQL

1. Set the database connection in `Bakanlik.API/appsettings.json`, or with the environment variable `ConnectionStrings__DefaultConnection`.
2. Start the API. Pending migrations are applied automatically on startup.
   ```bash
   dotnet run --project Bakanlik.API
   ```
3. Start the frontend:
   ```bash
   cd BakanlikUI
   npm install
   npm run dev
   ```

The JWT key in `appsettings.json` is a placeholder for local development only. In production, set it with the environment variable `TokenOptions__SecurityKey`.

## Deployment

The app ran in Docker containers on a VPS, deployed by a GitHub Actions workflow over SSH. The live demo has been taken offline, so the workflow now runs only when triggered manually.
