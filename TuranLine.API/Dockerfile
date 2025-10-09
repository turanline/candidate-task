# Build stage
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /source

# Copy csproj files and restore dependencies
COPY TuranLine.Entity/TuranLine.Entity.csproj TuranLine.Entity/
COPY TuranLine.DTO/TuranLine.DTO.csproj TuranLine.DTO/
COPY TuranLine.DataAccess/TuranLine.DataAccess.csproj TuranLine.DataAccess/
COPY TuranLine.Business/TuranLine.Business.csproj TuranLine.Business/
COPY TuranLine.API/TuranLine.API.csproj TuranLine.API/

RUN dotnet restore TuranLine.API/TuranLine.API.csproj

# Copy source code and build
COPY . .
RUN dotnet publish TuranLine.API/TuranLine.API.csproj -c Release -o /app/publish --no-restore

# Runtime stage
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app

# Create a non-root user
RUN adduser --disabled-password --gecos '' appuser && chown -R appuser /app
USER appuser

# Copy published app
COPY --from=build /app/publish .

# Expose port
EXPOSE 8080

# Set environment variables
ENV ASPNETCORE_URLS=http://*:8080
ENV ASPNETCORE_ENVIRONMENT=Production

ENTRYPOINT ["dotnet", "TuranLine.API.dll"]