using Microsoft.AspNetCore.Mvc;
using System.Net.Http;
using System.Text.Json;
using UAT_NextProj.Helper;
using UAT_NextProj.Models;

namespace UAT_NextProj.Common_API
{
    public static class TestRunFieldIds
    {
        public static int NonQAUsersID;
        public static int QAUsersID;
        public static int StatusID;
        public static int CreatedByID;
    }


    public class TestRunFieldsAPI : CommonAPI
    {
        
        private readonly CommonLogger _logger;
        public TestRunFieldsAPI(IHttpClientFactory httpClientFactory, CommonLogger commonLogger) : base(httpClientFactory, commonLogger)
        {
            _logger = commonLogger;
            
        }
        public async Task<string> FetchNonQaUsers()
        {
            var httpClient = _httpClientFactory.CreateClient();

            try
            {
                int id = TestRunFieldIds.NonQAUsersID;
                var responseBody = await FetchFields(id, "test-runs");


                return responseBody;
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

        public async Task<string> FetchQaUsers()
        {
            var httpClient = _httpClientFactory.CreateClient();

            try
            {
                int id = TestRunFieldIds.QAUsersID;
                var responseBody = await FetchFields(id, "test-runs");


                return responseBody;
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
        public async Task<string> FetchStatusDropdownValues()
        {
            try
            {
                int id = TestRunFieldIds.StatusID;
                // Create an HTTP client using IHttpClientFactory
                var httpClient = _httpClientFactory.CreateClient();

                // Create a new HTTP GET request to the API endpoint
                var request = new HttpRequestMessage(HttpMethod.Get, $"{BaseUrl}/settings/test-runs/fields/{id}/allowed-values");

                var token = ConfigSettings.Token;
                // Add the Authorization header with the bearer token 
                request.Headers.Add("Authorization", token);

                // Send the request and await the response
                var response = await httpClient.SendAsync(request);

                // Ensure the response was successful
                response.EnsureSuccessStatusCode();

                // Read the response content as a string
                var responseBody = await response.Content.ReadAsStringAsync();

                // Deserialize the response JSON to a list of TestRunFieldOption objects
                //var statusOptions = JsonSerializer.Deserialize<List<TestRunFieldOption>>(responseBody);

                // Return the list of allowed values (test run statuses)
                return responseBody;
            }
            catch (HttpRequestException httpRequestException)
            {
                // Handle specific HTTP request exceptions
                _logger.LogError(httpRequestException.Message, ProjectId);
                return "";
            }
            catch (JsonException jsonException)
            {
                // Handle JSON parsing exceptions
                _logger.LogError(jsonException.Message, ProjectId);
                // Console.WriteLine($"JSON parsing error: {jsonException.Message}");
                return "";
            }
            catch (Exception ex)
            {
                // Handle other possible exceptions
                _logger.LogError(ex.Message, ProjectId);

                // Console.WriteLine($"An error occurred: {ex.Message}");
                return "";
            }
        }       

    }
}
