using System.Text.Json;
using UAT_NextProj.Helper;
using UAT_NextProj.Models;

namespace UAT_NextProj.Common_API
{
    public class CommonAPI
    {
        protected readonly IHttpClientFactory _httpClientFactory ;
        protected readonly CommonLogger _logger;
        protected string BaseUrl;
        protected int ProjectId;
        protected string? ReleaseId;


        

        public enum  ObjectType : int
        {
            REQUIREMENT = 0,
            TESTCASE,
            TESTRUN,
            TESTSTEPS,
            DEFECTS
        }

        public CommonAPI(IHttpClientFactory httpClientFactory, CommonLogger commonLogger)
        {
            _httpClientFactory = httpClientFactory;
            _logger = commonLogger;
            ProjectId = ConfigSettings.ProjectId;
            BaseUrl = ConfigSettings.BaseUrl;
            ReleaseId = ConfigSettings.ReleaseId;

            
        }
        public CommonAPI  GetObject(ObjectType objectType)
        {
            if (object.Equals(ObjectType.REQUIREMENT, objectType))
                return new RequirementFieldAPI(_httpClientFactory,_logger);
            else if (object.Equals(ObjectType.TESTCASE, objectType))
                return new TestCaseFieldsAPI(_httpClientFactory, _logger);
            else if (object.Equals(ObjectType.TESTSTEPS, objectType))
                return new TestStepsFieldsAPI(_httpClientFactory, _logger);
            else if (object.Equals(ObjectType.TESTRUN, objectType))
                return new TestRunFieldsAPI(_httpClientFactory, _logger);
            else if (object.Equals(ObjectType.DEFECTS, objectType))
                return new DefectFieldAPI(_httpClientFactory, _logger);
            return null;
        }
        public async Task<string> FetchFields(int fieldId, string objectsKey, int pageSize=999)
        {
            var httpClient = _httpClientFactory.CreateClient();

            try
            {
                //int id = fieldId;
                var request = new HttpRequestMessage(HttpMethod.Get, $"{BaseUrl}/settings/{objectsKey}/fields/{fieldId}/allowed-values?pageSize={pageSize}");
                //request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", "91502aab-3c66-4ea5-9ea0-1fb29e280500");
                var token = ConfigSettings.Token;
                // Add the Authorization header with the bearer token 
                request.Headers.Add("Authorization", token);
                var response = await httpClient.SendAsync(request);
                response.EnsureSuccessStatusCode();

                var responseBody = await response.Content.ReadAsStringAsync();

                // Deserialize and filter
                var items = JsonSerializer.Deserialize<List<FieldValues>>(responseBody);
                var activeItems = items?.Where(item => item.is_active).ToList();

                return JsonSerializer.Serialize(activeItems);
            }
            catch (JsonException jsonEx)
            {
                _logger.LogError(jsonEx.Message, ProjectId);
                return "";
            }
            catch (Exception ex)
            {
                // Handle any other unforeseen exceptions
                _logger.LogError(ex.Message, ProjectId);
                //Console.WriteLine($"An error occurred: {ex.Message}");
                return "";
            }
        }
    }
    
}
