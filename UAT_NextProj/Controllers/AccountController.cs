using Microsoft.AspNetCore.Authentication.WsFederation;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authentication.Cookies;
using UAT_NextProj.Common_API;
using UAT_NextProj.Helper;

namespace UAT_NextProj.Controllers
{
    public class AccountController : Controller
    {
        private string? logoutUrlBase;
        private readonly CommonLogger _logger;
        public AccountController(IHttpClientFactory httpClientFactory, CommonLogger commonLogger, CommonAPI commonAPI)
        {
            _logger = commonLogger;
            logoutUrlBase = ConfigSettings.logOutUrl;
        }


            public IActionResult LoginChallenge()
        {
            var redirectUrl = TempData["RedirectUrl"] as string;
            if (string.IsNullOrEmpty(redirectUrl))
            {
                redirectUrl = Url.Content("~/"); // Default to home page
            }


            var properties = new AuthenticationProperties
            {
                RedirectUri = redirectUrl,
                //Items = { { "prompt", "login" } }  // Force re-authentication
            };
            return Challenge(properties, "WsFederation");
        }

        //public IActionResult Login()
        //{
        //    //if (!string.IsNullOrEmpty(redirectUrl))
        //    //{
        //    //    TempData["RedirectUrl"] = redirectUrl; // Store the redirect URL temporarily
        //    //}
        //    // Trigger the authentication challenge, redirecting to Microsoft login
        //    return View();
        //}

        public async Task<IActionResult> Logout(string redirectUrl = null)
        {
            if (!string.IsNullOrEmpty(redirectUrl))
            {
                TempData["RedirectUrl"] = redirectUrl; // Store the redirect URL temporarily
            }
            var appBaseUrl = $"{HttpContext.Request.Scheme}://{HttpContext.Request.Host}";
            // Sign out of the current authentication scheme (WS-Federation)
            await HttpContext.SignOutAsync(WsFederationDefaults.AuthenticationScheme);
            // Sign out from the cookie authentication (clear cookies)
            await HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);

            var logoutUri = $"{logoutUrlBase}?post_logout_redirect_uri={Uri.EscapeDataString(appBaseUrl+ "/Account/LoginChallenge")}";
            //var logoutUri2 = $"{logoutUrlBase}";

            // Redirect the user to the constructed logout URL
            return Redirect(logoutUri);
        }
    }
}
