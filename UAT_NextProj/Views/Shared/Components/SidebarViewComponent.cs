using Microsoft.AspNetCore.Mvc;

namespace UAT_NextProj.Views.Shared.Components
{
    public class SidebarViewComponent: ViewComponent
    {
        public async Task<IViewComponentResult> InvokeAsync()
        {

            return View();
        }
    }
}
