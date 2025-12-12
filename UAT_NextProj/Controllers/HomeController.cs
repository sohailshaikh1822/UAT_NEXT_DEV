using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Diagnostics;
using UAT_NextProj.Models;

namespace UAT_NextProj.Controllers
{
    [Authorize()]
    public class HomeController : BaseController
    {
        private readonly ILogger<HomeController> _logger;

        public HomeController(ILogger<HomeController> logger)
        {
            _logger = logger;
        }

        public IActionResult Index()
        {
            return View();
        }

        public IActionResult Privacy()
        {
            return View();
        }

        [ResponseCache(Duration = 0, Location = ResponseCacheLocation.None, NoStore = true)]
        public IActionResult Error()
        {
            return View(new ErrorViewModel { RequestId = Activity.Current?.Id ?? HttpContext.TraceIdentifier });
        }

        //-------------------------------------- LOGIN CONTROLLER ---------------------------------------------------------------//

        [HttpGet]
        public IActionResult Login()
        {
            return View();
        }



        [HttpPost]
        public IActionResult Login(loginModel model, string action)
        {
            if (action == "sso")
            {
                return OnPostSSO();
            }
            else if (action == "login")
            {
                return OnPostLogin(model);
            }

            return View(model);
        }

        private IActionResult OnPostSSO()
        {
            // Handle SSO login logic here
            return RedirectToAction("Index", "Home");
        }

        private IActionResult OnPostLogin(loginModel model)
        {
            // Handle native login logic here
            if (model.UserName == "test@example.com" && model.Password == "password")
            {
                return RedirectToAction("Index", "Home");
            }

            ModelState.AddModelError(string.Empty, "Invalid login attempt.");
            return View("Login", model);
        }









    }
}
