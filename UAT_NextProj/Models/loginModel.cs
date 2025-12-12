using Microsoft.AspNetCore.Mvc;

namespace UAT_NextProj.Models
{
    public class loginModel
    {
        [BindProperty]
        public string UserName { get; set; }
        [BindProperty]
        public string Password { get; set; }
    }
}
