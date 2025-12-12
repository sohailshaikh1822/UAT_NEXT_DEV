using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using System.Security.Claims;

namespace UAT_NextProj.Controllers
{


    public abstract class BaseController : Controller
    {
        [Authorize()]
        public override void OnActionExecuting(ActionExecutingContext context)
        {
            base.OnActionExecuting(context);

            var userClaims = User.Claims;
            // Extract the display name claim
            var displayNameClaim = userClaims.FirstOrDefault(c => c.Type == "http://schemas.microsoft.com/identity/claims/displayname");
            // If the claim is found, get the value
            var displayName = displayNameClaim?.Value;
            ViewData["DisplayName"] = displayName;


            // Fetch the username of the logged-in user
            var username = User.FindFirstValue(ClaimTypes.Name);
            ViewData["Username"] = username;

        }
    }
}
