using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using TuranLine.DataAccess.Context;
using TuranLine.DataAccess.UnitOfWork;
using TuranLine.DataAccess.Interfaces;
using TuranLine.DataAccess.Repositories;
using TuranLine.Business.Interfaces;
using TuranLine.Business.Services;
using TuranLine.Business.Mappings;
using AutoMapper;

var builder = WebApplication.CreateBuilder(args);

// Railway port configuration
var port = Environment.GetEnvironmentVariable("PORT") ?? "8080";
builder.WebHost.UseUrls($"http://*:{port}");

builder.Services.AddControllers();

// Database Context - Railway PostgreSQL with proper configuration
var connectionString = Environment.GetEnvironmentVariable("DATABASE_URL");
if (string.IsNullOrEmpty(connectionString))
{
    connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
}
else
{
    // Railway DATABASE_URL format: postgres://user:password@host:port/dbname
    var uri = new Uri(connectionString);
    connectionString = $"Host={uri.Host};Port={uri.Port};Database={uri.AbsolutePath.TrimStart('/')};Username={uri.UserInfo.Split(':')[0]};Password={uri.UserInfo.Split(':')[1]};SSL Mode=Require;Trust Server Certificate=true";
}

builder.Services.AddDbContext<TuranLineContext>(opt =>
{
    opt.UseNpgsql(connectionString, options =>
    {
        options.EnableRetryOnFailure(
            maxRetryCount: 3,
            maxRetryDelay: TimeSpan.FromSeconds(5),
            errorCodesToAdd: null);
    });
    
    // Configure for better concurrent access
    opt.EnableSensitiveDataLogging(false);
    opt.EnableServiceProviderCaching();
    opt.EnableDetailedErrors(builder.Environment.IsDevelopment());
});

// AutoMapper Configuration
builder.Services.AddAutoMapper(typeof(AddressProfile));

// Repository Pattern & Unit of Work - Use Scoped lifetime
builder.Services.AddScoped<IUnitOfWork, UnitOfWork>();
builder.Services.AddScoped<IAddressRepository, AddressRepository>();
builder.Services.AddScoped(typeof(IRepository<>), typeof(Repository<>));

// Business Services - Use Scoped lifetime
builder.Services.AddScoped<IAddressService, AddressService>();
builder.Services.AddScoped<IAddressParsingService, AddressParsingService>();

// CORS Configuration - FIX for Vercel
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.WithOrigins(
                "http://localhost:3000",
                "https://localhost:3000",
                "https://turanline-deneme-v2.vercel.app",
                "https://*.vercel.app"
            )
            .AllowAnyMethod()
            .AllowAnyHeader()
            .AllowCredentials();
    });
});

// Swagger/OpenAPI
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new Microsoft.OpenApi.Models.OpenApiInfo 
    { 
        Title = "TuranLine API", 
        Version = "v1",
        Description = "TuranLine Address Management API"
    });
});

// Logging Configuration
builder.Logging.ClearProviders();
builder.Logging.AddConsole();

var app = builder.Build();

// Configure the HTTP request pipeline.
app.UseSwagger();
app.UseSwaggerUI(c =>
{
    c.SwaggerEndpoint("/swagger/v1/swagger.json", "TuranLine API V1");
});

// Database Migration - Auto migrate on startup for Railway
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<TuranLineContext>();
    var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();
    
    try
    {
        logger.LogInformation("Starting database migration...");
        await context.Database.MigrateAsync();
        logger.LogInformation("Database migration completed successfully.");
    }
    catch (Exception ex)
    {
        logger.LogError(ex, "An error occurred while migrating the database.");
    }
}

// IMPORTANT: CORS must be before routing and controllers
app.UseCors();

app.UseHttpsRedirection();
app.UseRouting();
app.UseAuthorization();

// Map API routes with /api prefix
app.MapControllers();

// Health check endpoint
app.MapGet("/health", () => Results.Ok(new { status = "healthy", timestamp = DateTime.UtcNow }));

app.Run();
