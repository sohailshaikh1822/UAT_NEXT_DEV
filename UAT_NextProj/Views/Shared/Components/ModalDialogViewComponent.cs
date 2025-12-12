using Microsoft.AspNetCore.Mvc;

namespace UAT_NextProj.Views.Shared.Components
{
    public class ModalDialogViewComponent : ViewComponent
    {
        public async Task<IViewComponentResult> InvokeAsync()
        {

            return View();
        }
    }
}
