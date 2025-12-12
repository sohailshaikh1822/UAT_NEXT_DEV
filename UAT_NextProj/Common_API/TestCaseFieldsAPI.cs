using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using UAT_NextProj.Helper;

namespace UAT_NextProj.Common_API
{
    public static class TestCaseIds
    {
        public static int StatusID { get; set; }
        public static int TypeID { get; set; }
        public static int PriorityID { get; set; }
        public static int AssignedToID { get; set; }
        public static int NonQaUserID { get; set; }
        public static int AutomationID { get; set; }
        public static int CreatedByID { get; set; }

    }

    public class TestCaseFieldsAPI : CommonAPI
    {
        private readonly CommonLogger _logger;


       public TestCaseFieldsAPI(IHttpClientFactory httpClientFactory, CommonLogger commonLogger) : base(httpClientFactory, commonLogger)
        {

            _logger = commonLogger;

        }
        public async Task<string> FetchPriorityOptions()
        {
            try
            {

                string responseBody = await FetchFields(TestCaseIds.PriorityID, "test-cases");
                return responseBody;
            }
            catch (HttpRequestException e)
            {
                Console.WriteLine($"Request error: {e.Message}",ProjectId);
                return "";
            }
            catch (Exception e)
            {
                Console.WriteLine($"An error occurred: {e.Message}",ProjectId);
                return "";
            }
        }

        public async Task<string> FetchAssignedToOptions()
        {
            try
            {

                string responseBody = await FetchFields(TestCaseIds.AssignedToID, "test-cases");
                return responseBody;
            }
            catch (HttpRequestException e)
            {
                Console.WriteLine($"Request error: {e.Message}", ProjectId);
                return "";
            }
            catch (Exception e)
            {
                Console.WriteLine($"An error occurred: {e.Message}", ProjectId);
                return "";
            }
        }

        public async Task<string> FetchNonQaUserOptions()
        {
            try
            {
                string responseBody = await FetchFields(TestCaseIds.NonQaUserID, "test-cases");
                return responseBody;
            }
            catch (HttpRequestException e)
            {
                Console.WriteLine($"Request error: {e.Message}", ProjectId);
                return "";
            }
            catch (Exception e)
            {
                Console.WriteLine($"An error occurred: {e.Message}", ProjectId);
                return "";
            }
        }
    }
}
