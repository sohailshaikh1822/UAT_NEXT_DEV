using Microsoft.AspNetCore.Mvc;
using UAT_NextProj.Helper;

namespace UAT_NextProj.Common_API
{
    public static class RequirementIds
    {
        public static int TeamId { get; set; }
    }
    public class RequirementFieldAPI: CommonAPI
    {
        private readonly CommonLogger _logger;
        

        public RequirementFieldAPI(IHttpClientFactory httpClientFactory, CommonLogger commonLogger) : base(httpClientFactory, commonLogger)
        {
            _logger = commonLogger;
            
        }
        public async Task<string> FetchTeamField()
        {

            try
            {
                var teamAllowedValues = await FetchFields(RequirementIds.TeamId, "requirements");
                if (teamAllowedValues != null)
                {
                    return teamAllowedValues;
                }
                
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, ProjectId);

            }
            return "";
        }
    }
}
