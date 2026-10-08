using API.Data;
using API.Services;
using Azure.Storage.Blobs;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

var defaultConnection =
    builder.Configuration.GetConnectionString(
        "DefaultConnection"
    );

if (string.IsNullOrWhiteSpace(defaultConnection))
{
    throw new InvalidOperationException(
        "The DefaultConnection database connection string is not configured."
    );
}

builder.Services.AddDbContext<AppDbContext>(
    options =>
    {
        if (builder.Environment.IsDevelopment())
        {
            options.UseSqlite(defaultConnection);
        }
        else
        {
            options.UseSqlServer(defaultConnection);
        }
    }
);

var azureBlobConnectionString =
    builder.Configuration[
        "AzureBlobStorage:ConnectionString"
    ];

var azureBlobContainerName =
    builder.Configuration[
        "AzureBlobStorage:ContainerName"
    ];

if (string.IsNullOrWhiteSpace(
    azureBlobConnectionString
))
{
    throw new InvalidOperationException(
        "Azure Blob Storage connection string is not configured."
    );
}

if (string.IsNullOrWhiteSpace(
    azureBlobContainerName
))
{
    throw new InvalidOperationException(
        "Azure Blob Storage container name is not configured."
    );
}

builder.Services.AddSingleton(
    new BlobServiceClient(
        azureBlobConnectionString
    )
);

builder.Services.AddSingleton(
    serviceProvider =>
    {
        var blobServiceClient =
            serviceProvider
                .GetRequiredService<BlobServiceClient>();

        return blobServiceClient
            .GetBlobContainerClient(
                azureBlobContainerName
            );
    }
);

builder.Services.AddSingleton<
    AzureBlobStorageService
>();

var jwtSettings =
    builder.Configuration.GetSection("JwtSettings");

var secretKey = jwtSettings["SecretKey"];

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme =
        JwtBearerDefaults.AuthenticationScheme;

    options.DefaultChallengeScheme =
        JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters =
        new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,

            ValidIssuer = jwtSettings["Issuer"],
            ValidAudience = jwtSettings["Audience"],

            IssuerSigningKey =
                new SymmetricSecurityKey(
                    Encoding.UTF8.GetBytes(secretKey!)
                )
        };

    options.Events = new JwtBearerEvents
    {
        OnMessageReceived = context =>
        {
            var accessToken =
                context.Request.Query["access_token"];

            var path =
                context.HttpContext.Request.Path;

            if (
                !string.IsNullOrEmpty(accessToken) &&
                path.StartsWithSegments(
                    "/hubs/panic-alerts"
                )
            )
            {
                context.Token = accessToken;
            }

            return Task.CompletedTask;
        }
    };
});

builder.Services.AddControllers();
builder.Services.AddSignalR();

var angularOrigin =
    builder.Environment.IsDevelopment()
        ? "http://localhost:4200"
        : "https://kcaa-web-2021398892-ddg8e3fsdqcjatbw.southafricanorth-01.azurewebsites.net";

builder.Services.AddCors(options =>
{
    options.AddPolicy(
        "AllowAngularDashboard",
        policy =>
        {
            policy
                .WithOrigins(angularOrigin)
                .AllowAnyHeader()
                .AllowAnyMethod()
                .AllowCredentials();
        });
});

var app = builder.Build();

await SeedData.SeedAsync(app.Services);

 app.UseHttpsRedirection();

app.UseCors("AllowAngularDashboard");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.MapHub<API.Hubs.PanicAlertHub>(
    "/hubs/panic-alerts"
);

app.Run();