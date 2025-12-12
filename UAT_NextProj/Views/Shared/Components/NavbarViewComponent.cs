using Microsoft.AspNetCore.Mvc;

namespace UAT_NextProj.Views.Shared.Components
{
    
    public class NavbarViewComponent: ViewComponent
    {
        public async Task<IViewComponentResult> InvokeAsync()
        {
            
            return View();
        }
    }
}
