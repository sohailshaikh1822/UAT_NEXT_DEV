using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
namespace UAT_NextProj.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class PdfsAndVideoController : ControllerBase
    {
        private readonly IConfiguration _configuration;
        public PdfsAndVideoController(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        [HttpGet("pdf-urls")]
        public IActionResult GetPdfUrls()
        {
            var pdfUrls = _configuration.GetSection("PdfUrls").GetChildren()
                .ToDictionary(x => x.Key, x => x.Value);
            return Ok(pdfUrls);
        }

        [HttpGet("video-urls")]
        public IActionResult GetVideoUrls()
        {
            var videoUrls = _configuration.GetSection("VideoUrls").GetChildren()
                .ToDictionary(x => x.Key, x => x.Value);
            return Ok(videoUrls);
        }

    }
}


