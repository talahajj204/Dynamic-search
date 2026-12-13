using System.Net;
using System.Text.Json;
using Microsoft.Data.SqlClient;

namespace DynamicSearch.Api.Middleware;

public class ExceptionMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionMiddleware> _logger;

    public ExceptionMiddleware(
        RequestDelegate next,
        ILogger<ExceptionMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (OperationCanceledException)
            when (context.RequestAborted.IsCancellationRequested)
        {
            _logger.LogInformation("Request cancelled.");
        }
        catch (Exception exception)
        {
            _logger.LogError(
                exception,
                "Request failed. TraceId: {TraceId}",
                context.TraceIdentifier
            );

            if (context.Response.HasStarted)
            {
                throw;
            }

            await HandleExceptionAsync(context, exception);
        }
    }

    private static async Task HandleExceptionAsync(
        HttpContext context,
        Exception exception)
    {
        var (statusCode, message) = exception switch
        {
            ArgumentException => (
                HttpStatusCode.BadRequest,
                "Invalid request parameters."
            ),

            UnauthorizedAccessException => (
                HttpStatusCode.Forbidden,
                "Access denied."
            ),

            KeyNotFoundException => (
                HttpStatusCode.NotFound,
                "Requested resource was not found."
            ),

            SqlException sqlException
                when sqlException.Number == -2 => (
                HttpStatusCode.GatewayTimeout,
                "Database operation timed out."
            ),

            TimeoutException => (
                HttpStatusCode.GatewayTimeout,
                "The operation timed out."
            ),

            SqlException => (
                HttpStatusCode.InternalServerError,
                "A database error occurred."
            ),

            _ => (
                HttpStatusCode.InternalServerError,
                "An unexpected error occurred."
            )
        };

        context.Response.Clear();

        context.Response.ContentType = "application/json";

        context.Response.StatusCode = (int)statusCode;

        var response = new
        {
            success = false,
            statusCode = (int)statusCode,
            message = message,
            traceId = context.TraceIdentifier
        };

        await context.Response.WriteAsync(
            JsonSerializer.Serialize(response)
        );
    }
}