using System.Net.Http;

namespace UAT_NextProj.Helper
{
   
    public class CommonLogger
    {
        private readonly ILogger _logger;

        public CommonLogger(ILogger<CommonLogger> logger)
        {
            _logger = logger;
        }

        public void LogInformation(string message,int projectId)
        {
            _logger.LogInformation($"Info: {message} - ProjectId: {projectId}");
        }
        public void LogError(string errorMessage, int projectId)
        {
            _logger.LogError($"Error: {errorMessage} - ProjectId: {projectId}");
        }
        public void LogTraces(string message, int projectId)
        {
            _logger.LogTrace($"Trace: {message} - ProjectId: {projectId}");
        }
         
    }
}
