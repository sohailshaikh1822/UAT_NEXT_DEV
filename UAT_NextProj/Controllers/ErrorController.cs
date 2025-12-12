using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using UAT_NextProj.Helper;

namespace UAT_NextProj.Controllers
{
    [Authorize(Policy = "AdminOnly")]
    public class ErrorController : BaseController
    {
        private readonly ILogger<ErrorController> _logger;
        //private readonly CommonLogger _logger;
        public ErrorController(ILogger<ErrorController> logger)
        {
            _logger = logger;
        }
       
            public void HandleClientSideError(string message, string source, string? stackTrace, int? lineno, int? colno)
        {
            string exceptionMessage = "Global exception occurred with";

            if (message != null)
            {
                exceptionMessage += $" Message: {message}";
            }

            if (source != null)
            {
                exceptionMessage += $" Source: {source}";
            }

            if (lineno != null)
            {
                exceptionMessage += $" LineNumber: {lineno}";
            }

            if (colno != null)
            {
                exceptionMessage += $" ColumnNumber: {colno}";
            }

            if (stackTrace != null)
            {
                exceptionMessage += $" StackTrace: {stackTrace}";
            }
            //throw new Exception(exceptionMessage);
            _logger.LogError(exceptionMessage);


        }
        //public IActionResult GlobalError()
        //{
        //        ViewData["IsErrorPage"] = "true";

        //    //return PartialView("_GlobalError");
        //    return PartialView("_GlobalError");
        //}
    }
}