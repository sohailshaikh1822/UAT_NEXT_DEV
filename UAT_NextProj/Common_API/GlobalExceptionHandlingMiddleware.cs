using Azure;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;
using System.Net;

namespace UAT_NextProj.Common_API
{
    public class GlobalExceptionHandlingMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger<GlobalExceptionHandlingMiddleware> _logger;
        private readonly IHostEnvironment _env;

        public GlobalExceptionHandlingMiddleware(RequestDelegate next, ILogger<GlobalExceptionHandlingMiddleware> logger, IHostEnvironment env)
        {
            _next = next;
            _logger = logger;
            _env = env;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            try
            {
                await _next(context);

            }
            catch (Exception ex)
            {
                _logger.LogError(ex, ex.Message);
                //context.response......
                context.Response.StatusCode = (int)HttpStatusCode.InternalServerError;
                var errorResponse = new
                {
                    Message = "Global exception. An unexpected error occurred.",
                    ExceptionDetails = ex.Message, // Include exception details in development
                    StackTrace = ex.StackTrace
                };
                await context.Response.WriteAsJsonAsync(errorResponse);
                //if (_env.IsDevelopment())
                //{

                //    var errorResponse = "<div class='global-error-message-wrapper'>" +
                //           "<p>Message: " + ex.Message + "</p>" +
                //           "<p>StackTrace: " + ex.StackTrace + "</p>" +
                //           "<p>Source: " + ex.Source + "</p>" +
                //           "</div>";
                //    //var response = new
                //    //{
                //    //    status = 500,
                //    //    errorResponse = errorResponse
                //    //};
                //    await context.Response.WriteAsJsonAsync(errorResponse);
                //}
                //else {
                //var errorResponse = "<div class='global-error-message-wrapper'>" +
                //        "<h2>An unexpected error has occurred. Please try again</h2>" +
                //        "</div>";

                // Set the response content type as HTML
                //context.Response.ContentType = "text/html";
                //var response = new
                //{
                //    status = 500,
                //    errorResponse = errorResponse
                //};
                //    var errorResponse = new
                //    {
                //        Message = "Global exception. An unexpected error occurred.",
                //        ExceptionDetails = ex.Message, // Include exception details in development
                //        StackTrace = ex.StackTrace
                //    };
                //    await context.Response.WriteAsJsonAsync(errorResponse);
                //    //await context.Response.WriteAsync(errorMessage);
                //}
            }
        }
    }
}
