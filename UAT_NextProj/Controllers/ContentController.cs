using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace UAT_NextProj.Controllers
{
    public class ContentController : Controller
    {
        public IActionResult Resources()
        {
            return PartialView("_Resources");
        }
    }
}
