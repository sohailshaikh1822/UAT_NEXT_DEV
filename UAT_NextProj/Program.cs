using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authentication.WsFederation;
using Microsoft.AspNetCore.Http.Features;
using Microsoft.Extensions.Logging.ApplicationInsights;
using Microsoft.IdentityModel.Tokens;
using UAT_NextProj.Common_API;
using UAT_NextProj.Helper;



var builder = WebApplication.CreateBuilder(args);
var configuration = builder.Configuration;
//string connstring = System.Configuration.ConfigurationManager.AppSettings["APPLICATIONINSIGHTS_CONNECTION_STRING"];

// Add services to the container.
builder.Services.AddControllersWithViews();
builder.Services.AddSingleton<CommonLogger>();
builder.Services.AddSingleton<TestRunFieldsAPI>();
builder.Services.AddSingleton<RequirementFieldAPI>();
builder.Services.AddSingleton<TestCaseFieldsAPI>();
builder.Services.AddSingleton<TestStepsFieldsAPI>();
builder.Services.AddSingleton<DefectFieldAPI>();
builder.Services.AddSingleton<CommonAPI>();
builder.Services.AddHttpClient();
//builder.WebHost.ConfigureKestrel(options =>
//{
//    options.Limits.MaxRequestBodySize = 100 * 1024 * 1024;
//});
builder.Services.Configure<FormOptions>(options =>
{
    options.MultipartBodyLengthLimit = 30 * 1024 * 1024;
});
var connstring = Environment.GetEnvironmentVariable("APPLICATIONINSIGHTS_CONNECTION_STRING");


if (connstring == null)
{
    connstring = builder.Configuration.GetValue<string>("APPLICATIONINSIGHTS_CONNECTION_STRING");
}
string Wtrealm = configuration["Wsfed:Realm"];
string metaAddress = configuration["Wsfed:MetaAddress"];
try
{

    builder.Services.AddAuthentication(sharedOptions =>
    {
        sharedOptions.DefaultScheme = CookieAuthenticationDefaults.AuthenticationScheme;

        sharedOptions.DefaultChallengeScheme = WsFederationDefaults.AuthenticationScheme;

    })
    .AddCookie(options =>
    {
        options.AccessDeniedPath = "/Shared/Error";
        //options.LoginPath = "/Account/Login";
        options.ExpireTimeSpan = TimeSpan.FromMinutes(120); // Set session timeout to 120 minutes
        options.Cookie.MaxAge = options.ExpireTimeSpan;
        options.SlidingExpiration = true; // Reset expiration time on every request
        // Ensure the cookie is persistent, not a session cookie
        options.Cookie.IsEssential = true; // Essential for authentication to work
        //options.Cookie.SecurePolicy = CookieSecurePolicy.Always; // Ensures cookie is sent only over HTTPS
        //options.Cookie.SameSite = SameSiteMode.None; // Adjust as needed based on your app's requirements
        // Custom redirect for AJAX requests
        //options.Events.OnRedirectToLogin = context =>
        //{
        //    if (IsAjaxRequest(context.Request))
        //    {
        //        context.Response.StatusCode = 401; // Unauthorized for AJAX requests
        //        return Task.CompletedTask;
        //    }

        //    // Redirect to login page for non-AJAX requests
        //    context.Response.Redirect(context.RedirectUri);
        //    return Task.CompletedTask;
        //};
    })
  .AddWsFederation(options =>
  {
      options.Wtrealm = Wtrealm;
      options.MetadataAddress = metaAddress;
      options.CallbackPath = "/signin-wsfed";
      //options.SignInScheme = "Cookies";
      options.TokenValidationParameters = new TokenValidationParameters
      {

          RoleClaimType = "http://schemas.microsoft.com/ws/2008/06/identity/claims/role"
      };
      options.UseTokenLifetime = false;
      // Custom event to handle AuthorizationFailed equivalent
      options.Events.OnRedirectToIdentityProvider = context =>
      {
          string requestedWithHeader = context.Request.Headers["X-Requested-With"];

          // Check if the request is an AJAX request
          if (!string.IsNullOrEmpty(requestedWithHeader) && requestedWithHeader.Equals("XMLHttpRequest", StringComparison.OrdinalIgnoreCase))
          {
              // Set 401 for ajax
              var refererUrl = context.Request.Headers["Referer"].ToString();
              context.Response.StatusCode = 401;
              context.Response.ContentType = "application/json";
              var response = new { status = 401, message = "Unauthorized", redirectURL = refererUrl };
              context.Response.WriteAsJsonAsync(response);
              context.HandleResponse();
          }

          return Task.CompletedTask;
      };
  });

    builder.Services.AddAuthorization(options =>
    {
        options.AddPolicy("AdminOnly", policy => policy.RequireClaim("http://schemas.microsoft.com/ws/2008/06/identity/claims/role", "Admin"));
        options.AddPolicy("UserOnly", policy => policy.RequireClaim("http://schemas.microsoft.com/ws/2008/06/identity/claims/role", "User"));// policy.RequireRole("User"));
    });


}


catch (Exception ex)
{
    //_logger.LogDebug($"App start exception: {ex}");
}


#region Populate Config Global Variables
ConfigSettings.SetConfig(configuration);
#endregion

builder.Services.AddControllersWithViews();
builder.Services.AddHttpClient();
builder.Logging.AddApplicationInsights(
        configureTelemetryConfiguration: (config) =>
            config.ConnectionString = (connstring),
            configureApplicationInsightsLoggerOptions: (options) => { }
    );

builder.Logging.AddFilter<ApplicationInsightsLoggerProvider>("your-category", LogLevel.Trace);
var app = builder.Build();

// Configure the HTTP request pipeline.
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    // The default HSTS value is 30 days. You may want to change this for production scenarios, see https://aka.ms/aspnetcore-hsts.
    app.UseHsts();
}

app.UseHttpsRedirection();
app.UseStaticFiles();

app.UseRouting();

app.UseAuthentication();
app.UseAuthorization();
app.UseMiddleware<GlobalExceptionHandlingMiddleware>();

//app.Use(async (context, next) =>
//{
//    if (!context.User.Identity.IsAuthenticated && context.Request.Path != "/signin-wsfed")
//    {
//        await context.ChallengeAsync(WsFederationDefaults.AuthenticationScheme);
//    }
//    else
//    {
//        await next();
//    }
//});

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=AuthorUAT}/{action=Index}/{id?}");

app.Run();