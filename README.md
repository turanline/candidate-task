# TuranLine Address Management System

A full-stack address management system built with .NET 8 Web API backend and Next.js frontend, designed for managing address data with bulk import capabilities.

## Architecture

```
???????????????????????    ???????????????????????
?   Frontend (Web)    ?    ?   Backend (API)     ?
?                     ?    ?                     ?
?  ???????????????    ?    ?  ???????????????    ?
?  ?   Next.js   ?    ??????  ?   Web API   ?    ?
?  ? TypeScript  ?    ?    ?  ?    .NET 8   ?    ?
?  ?  Tailwind   ?    ?    ?  ?             ?    ?
?  ???????????????    ?    ?  ???????????????    ?
?                     ?    ?         ?           ?
???????????????????????    ?  ???????????????    ?
                           ?  ?  Business   ?    ?
???????????????????????    ?  ?   Layer     ?    ?
?    Deployment       ?    ?  ???????????????    ?
?                     ?    ?         ?           ?
?  Frontend: Vercel   ?    ?  ???????????????    ?
?  Backend:  Railway  ?    ?  ? Data Access ?    ?
?  Database: Railway  ?    ?  ?   Layer     ?    ?
?             PostgreSQL   ?  ???????????????    ?
???????????????????????    ?         ?           ?
                           ?  ???????????????    ?
                           ?  ? PostgreSQL  ?    ?
                           ?  ?  Database   ?    ?
                           ?  ???????????????    ?
                           ???????????????????????
```

## Features

### Backend Features
- **RESTful API** with .NET 8 Web API
- **Clean Architecture** with Repository & Unit of Work patterns  
- **Entity Framework Core** with PostgreSQL
- **AutoMapper** for object mapping
- **Bulk Import** with transaction support and retry policies
- **CRUD Operations** for address management
- **Error Handling** with comprehensive logging
- **Swagger Documentation** 
- **CORS Support** for cross-origin requests

### Frontend Features
- **Next.js 15** with TypeScript
- **Server-side Rendering** (SSR)
- **Responsive Design** with Tailwind CSS
- **Real-time Search & Filtering**
- **Sorting & Pagination**
- **Bulk Import Interface**
- **Toast Notifications**
- **Modal Details View**

## Tech Stack

### Backend
- **.NET 8** - Web API Framework
- **Entity Framework Core 9** - ORM
- **PostgreSQL** - Database
- **AutoMapper** - Object mapping
- **Swagger/OpenAPI** - API documentation

### Frontend  
- **Next.js 15** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS 4** - Styling
- **Axios** - HTTP client
- **React Hot Toast** - Notifications
- **Heroicons** - Icons

### DevOps & Deployment
- **Docker** - Containerization
- **Railway** - Backend hosting & database
- **Vercel** - Frontend hosting
- **GitHub Actions** - CI/CD (optional)

## Project Structure

```
turanline-address-management/
??? ?? TuranLine.API/                 # Web API Layer
?   ??? Controllers/                  # API Controllers
?   ??? Program.cs                   # Application entry point
?   ??? appsettings.json            # Configuration
?   ??? Dockerfile                  # Docker configuration
?
??? ?? TuranLine.Business/           # Business Logic Layer
?   ??? Services/                    # Business services
?   ??? Interfaces/                  # Service interfaces
?   ??? Mappings/                   # AutoMapper profiles
?
??? ?? TuranLine.DataAccess/         # Data Access Layer
?   ??? Context/                     # DbContext
?   ??? Repositories/               # Repository implementations
?   ??? UnitOfWork/                # Unit of Work pattern
?   ??? Interfaces/                 # Repository interfaces
?   ??? Configurations/            # Entity configurations
?
??? ?? TuranLine.Entity/             # Domain Entities
?   ??? Address.cs                  # Address entity
?   ??? BaseEntity.cs              # Base entity class
?
??? ?? TuranLine.DTO/                # Data Transfer Objects
?   ??? AddressDTO.cs              # Address DTOs
?
??? ?? TuranLine.Web/                # Next.js Frontend
?   ??? src/
?   ?   ??? components/             # React components
?   ?   ??? services/              # API services
?   ?   ??? types/                 # TypeScript types
?   ?   ??? pages/                 # Next.js pages
?   ??? public/                    # Static assets
?   ??? package.json              # Dependencies
?   ??? tailwind.config.js        # Tailwind configuration
?
??? ?? Dockerfile                   # Root Docker configuration
??? ?? railway.json                # Railway deployment config
??? ?? .dockerignore               # Docker ignore file
??? ?? README.md                   # This file
```

## Quick Start

### Prerequisites
- **.NET 8 SDK** ([Download](https://dotnet.microsoft.com/download/dotnet/8.0))
- **Node.js 18+** ([Download](https://nodejs.org/))
- **PostgreSQL** (local) or **Railway account** (cloud)
- **Git**

### 1. Clone Repository

```bash
git clone https://github.com/yourusername/turanline-address-management.git
cd turanline-address-management
```

### 2. Backend Setup

```bash
# Navigate to API project
cd TuranLine.API

# Restore packages
dotnet restore

# Update connection string in appsettings.json
# "DefaultConnection": "Host=localhost;Database=turanline;Username=postgres;Password=yourpassword"

# Run migrations
dotnet ef migrations add InitialCreate --project ../TuranLine.DataAccess
dotnet ef database update --project ../TuranLine.DataAccess

# Run the API
dotnet run
```

API will be available at: `https://localhost:5011`

### 3. Frontend Setup

```bash
# Navigate to frontend
cd TuranLine.Web

# Install dependencies
npm install

# Update API URL in .env.local
echo "NEXT_PUBLIC_API_URL=http://localhost:5011/api" > .env.local

# Run development server
npm run dev
```

Frontend will be available at: `http://localhost:3000`

## ?? Docker Development

### Run with Docker Compose

```bash
# Build and run all services
docker-compose up --build

# Frontend: http://localhost:3000
# Backend: http://localhost:5011
# Database: PostgreSQL on port 5432
```

### Individual Docker Commands

```bash
# Build backend
docker build -t turanline-api .

# Run backend container
docker run -p 5011:8080 turanline-api
```

##  Database Schema

### Address Entity
```sql
CREATE TABLE Addresses (
    Id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    Region           VARCHAR(100) NOT NULL,
    City             VARCHAR(100) NOT NULL,
    BranchNumber     VARCHAR(50) NOT NULL,
    FullAddress      TEXT NOT NULL,
    Phone            VARCHAR(20),
    WorkingHours     VARCHAR(100),
    CreatedAt        TIMESTAMP NOT NULL DEFAULT NOW(),
    UpdatedAt        TIMESTAMP,
    IsDeleted        BOOLEAN NOT NULL DEFAULT FALSE,
    
    CONSTRAINT UK_Address_Region_City_Branch 
    UNIQUE (Region, City, BranchNumber)
);
```

## API Endpoints

### Address Management
- `GET /api/addresses` - Get addresses (paginated)
- `GET /api/addresses/{id}` - Get address by ID
- `POST /api/addresses` - Create new address
- `PUT /api/addresses/{id}` - Update address
- `DELETE /api/addresses/{id}` - Delete address
- `POST /api/addresses/import` - Bulk import addresses

### Health Check
- `GET /health` - API health status

### API Documentation
- `GET /swagger` - Swagger UI documentation

## Bulk Import Format

The system supports bulk import with the following text format:

```text
Region, City, Branch Info: Full Address, Phone, Working Hours
```

**Example:**
```text
???????? ???????, ????, ? 1: ???. ?????????, 12?, +380442277557, ??-?? 09:00-18:00
???????? ???????, ??????, ? 2: ??. ????????????, 1/3, +380442278881, ??-?? 08:00-20:00
```

## Deployment

### Backend Deployment (Railway)

1. **Create Railway Account**: [railway.app](https://railway.app)

2. **Deploy from GitHub**:
   - Connect your GitHub repository
   - Railway will auto-detect .NET project
   - Add PostgreSQL service

3. **Environment Variables**:
   ```
   ASPNETCORE_ENVIRONMENT=Production
   PORT=8080
   ```

4. **Database**: Railway will automatically provide `DATABASE_URL`

### Frontend Deployment (Vercel)

1. **Create Vercel Account**: [vercel.com](https://vercel.com)

2. **Deploy from GitHub**:
   - Import your repository
   - Set root directory to `TuranLine.Web`
   - Vercel will auto-detect Next.js

3. **Environment Variables**:
   ```
   NEXT_PUBLIC_API_URL=https://your-api.railway.app/api
   ```

## Configuration

### Backend Configuration (appsettings.json)
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Database=turanline;Username=postgres;Password=password"
  },
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  }
}
```

### Frontend Configuration (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:5011/api
```

## Testing

### Backend Tests
```bash
# Run unit tests
dotnet test

# Run with coverage
dotnet test --collect:"XPlat Code Coverage"
```

### Frontend Tests
```bash
# Run tests
npm test

# Run with coverage
npm run test:coverage
```

## Performance Optimization

### Backend Optimizations
- **Connection Pooling**: EF Core connection pooling enabled
- **Retry Policies**: Automatic retry for transient failures
- **Async/Await**: All operations are asynchronous
- **Transaction Management**: Unit of Work pattern with transactions

### Frontend Optimizations
- **Server-side Rendering**: Next.js SSR for better SEO
- **Code Splitting**: Automatic code splitting
- **Image Optimization**: Next.js built-in image optimization
- **Caching**: HTTP response caching

## Security Features

- **CORS Configuration**: Properly configured for production
- **Input Validation**: Model validation on all endpoints
- **SQL Injection Prevention**: EF Core parameterized queries
- **Error Handling**: Secure error responses
- **Environment Variables**: Sensitive data in environment variables

## Troubleshooting

### Common Issues

1. **CORS Errors**
   ```
   Solution: Check backend CORS configuration in Program.cs
   Verify frontend URL is added to allowed origins
   ```

2. **Database Connection**
   ```
   Solution: Verify connection string format
   For Railway: Use DATABASE_URL environment variable
   ```

3. **Build Failures**
   ```
   Solution: Check .NET SDK version (requires .NET 8)
   Restore NuGet packages: dotnet restore
   ```

### Debug Mode

```bash
# Backend debug mode
dotnet run --configuration Debug

# Frontend debug mode  
npm run dev
```

## Contributing

1. **Fork the repository**
2. **Create feature branch**: `git checkout -b feature/amazing-feature`
3. **Commit changes**: `git commit -m 'Add amazing feature'`
4. **Push to branch**: `git push origin feature/amazing-feature`
5. **Open Pull Request**

### Code Standards
- **C#**: Follow Microsoft C# conventions
- **TypeScript**: Follow Airbnb TypeScript guidelines
- **Commit Messages**: Use conventional commits
