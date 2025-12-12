using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;
using System.Linq.Dynamic.Core;
using System.Net;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using UAT_NextProj.Common_API;
using UAT_NextProj.Helper;
using UAT_NextProj.Models;
using UAT_NextProj.ViewModels;

namespace UAT_NextProj.Controllers
{
    [Authorize(Policy = "AdminOnly")]
    public class AuthorUATController : BaseController
    {
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly CommonLogger _logger;
        private string BaseUrl;
        private int projectId;
        private int moduleProjectId;
        public static string requirementData = "";
        public static string allowed_values = "";
        public static List<string> moduleParentId;
        public static List<JToken> featureIds;
        public static List<Requirement> Allrequirements = new List<Requirement>();
        private int StatusID;
        private int TypeID;
        private int PriorityID;
        private int AssignedToID;
        private int NonQaUserID;
        private int AutomationID;
        private int UATCategoryID;
        private int testCaseDestinationModuleId;



        private readonly RequirementFieldAPI _requirementFieldAPI;
        private readonly TestCaseFieldsAPI _testCaseFieldsAPI;
        private readonly TestStepsFieldsAPI _testStepsFieldsAPI;
        private readonly CommonAPI _commonAPI;
        private readonly int CreatedByID;

        //Updated 10-07-2024
        public AuthorUATController(IHttpClientFactory httpClientFactory, CommonLogger commonLogger, CommonAPI commonAPI)
        {
            _commonAPI = commonAPI;

            _requirementFieldAPI = (RequirementFieldAPI)_commonAPI.GetObject(CommonAPI.ObjectType.REQUIREMENT);
            _testCaseFieldsAPI = (TestCaseFieldsAPI)_commonAPI.GetObject(CommonAPI.ObjectType.TESTCASE); ;
            _testStepsFieldsAPI = (TestStepsFieldsAPI)_commonAPI.GetObject(CommonAPI.ObjectType.TESTSTEPS);
            _httpClientFactory = httpClientFactory;
            _logger = commonLogger;
            projectId = ConfigSettings.ProjectId;
            BaseUrl = ConfigSettings.BaseUrl;
            moduleProjectId = ConfigSettings.ModuleProjectId;
            testCaseDestinationModuleId = ConfigSettings.TestCaseDestinationModuleId;

            StatusID = TestCaseIds.StatusID;
            TypeID = TestCaseIds.TypeID;
            PriorityID = TestCaseIds.PriorityID;
            AssignedToID = TestCaseIds.AssignedToID;
            NonQaUserID = TestCaseIds.NonQaUserID;
            AutomationID = TestCaseIds.AutomationID;
            UATCategoryID = TestStepFieldsId.UATCategoryID;
            CreatedByID = TestCaseIds.CreatedByID;
            

        }

        public async Task<IActionResult> Index()
        {
            var project = await GetProjectAsync();
            ViewBag.ProjectName = project;
            ViewData["ActiveTab"] = "AuthorTab";
            return View();
        }

        public async Task<JObject> GetProjectAsync()
        {
            try
            {
                var httpClient = _httpClientFactory.CreateClient();
                var request = new HttpRequestMessage(HttpMethod.Get, $"{BaseUrl}/modules/{moduleProjectId}");
                //var request = new HttpRequestMessage(HttpMethod.Get, $"{BaseUrl}");
                //var request = new HttpRequestMessage(HttpMethod.Get, "https://pursuitrnd.qtestnet.com/api/v3/projects/130015/test-cycles?parentId=920054&parentType=release&expand=descendants");
                var token = ConfigSettings.Token;
                // Add the Authorization header with the bearer token 
                request.Headers.Add("Authorization", token);

                // Send the request and await the response 
                var response = await httpClient.SendAsync(request);

                // Ensure the response was successful 
                response.EnsureSuccessStatusCode();
                if (response.StatusCode == HttpStatusCode.OK)
                {
                    // Read the response content as a string 
                    var responseBody = await response.Content.ReadAsStringAsync();
                    return JObject.Parse(responseBody);
                }


            }
            catch (Exception ex)
            {
                _logger.LogInformation(ex.Message, projectId);
            }
            return new JObject();
        }

        [HttpGet]
        public IActionResult GetConfig()
        {
            var config = new
            {
                ModuleProjectId = moduleProjectId,
                assignToId = AssignedToID,
                nonQaUserID = NonQaUserID,
                priorityId = PriorityID,
                createdByID = CreatedByID,
                TestCaseDestinationModuleId = testCaseDestinationModuleId

            };
            return Ok(config);
        }

        public async Task<IActionResult> UpdateRightPanel(string detail, int pageNumber = 1)
        {
            var requirements = new Requirement();
            var testCaseDetailsList = new TestCaseDetails();

            try
            {
                // Deserialize the detail string into your object (if it's JSON)
                var matchingReqDetail = System.Text.Json.JsonSerializer.Deserialize<Requirement>(detail);

                requirements = matchingReqDetail;
                var moduleDetails = await FetchModuleName(requirements.parent_id);
                var moduleName = moduleDetails.name;
                ViewBag.ModuleName = moduleName;


                // Fetch a single TestCaseDetails object
                testCaseDetailsList = await FetchTestCasesBatch(requirements.id, pageNumber);


            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, requirements.id);
            }



            var viewModel = new RequirementDetailsViewModel
            {
                Requirements = requirements,
                TestCaseDetails = testCaseDetailsList,
                BatchedTestCaseIds = batchedTestCaseIds
            };

            return PartialView("_RequirementDetails", viewModel);
        }

        public async Task<TestCaseDetails> FetchTestCasesBatch(int reqid, int pageNumber = 1)
        {
            var testCaseDetailsList = new TestCaseDetails();
            try
            {
                var linkedTestCases = await FetchLinkedTestCases(reqid);
                var AllLinkedTestCases = linkedTestCases.objects;
                var TotalTestCases = AllLinkedTestCases.Count;
                var SortedTestCases = AllLinkedTestCases.OrderBy(tc => tc.pid).ToList();
                Dictionary<int, List<int>> batchedTestCaseIds = ExtractTestCaseIdsAndRemaining(SortedTestCases);
                // Fetch a single TestCaseDetails object
                if (batchedTestCaseIds.ContainsKey(pageNumber))
                {
                    testCaseDetailsList = await FetchTestCaseFromIds(batchedTestCaseIds[pageNumber]);
                }
                else
                {
                    //if (TotalTestCases % 10 == 0) { }
                    pageNumber = pageNumber - 1;
                    var testCaseIds = batchedTestCaseIds[pageNumber];
                    testCaseDetailsList = await FetchTestCaseFromIds(testCaseIds);
                }
                testCaseDetailsList.totalEntries = TotalTestCases;
                testCaseDetailsList.totalBatches = batchedTestCaseIds?.Count ?? 0;
                testCaseDetailsList.pageNumber = pageNumber;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, reqid);
            }
            TempData["BatchedTestCaseIds"] = System.Text.Json.JsonSerializer.Serialize(batchedTestCaseIds);
            return testCaseDetailsList;
        }

        [HttpGet]
        private async Task<ModuleDetails> FetchModuleName(int reqParentId)
        {
            try
            {

                var httpClient = _httpClientFactory.CreateClient();

                var request = new HttpRequestMessage(HttpMethod.Get, $"{BaseUrl}/modules/{reqParentId}");
                var token = ConfigSettings.Token;
                // Add the Authorization header with the bearer token 
                request.Headers.Add("Authorization", token);
                var content = new StringContent("", null, "text/plain");
                request.Content = content;
                var response = await httpClient.SendAsync(request);

                // Ensure the response was successful
                response.EnsureSuccessStatusCode();


                // Read the response body as a string
                var responseBody = await response.Content.ReadAsStringAsync();

                // Deserialize the response body into a single TestLog object
                var moduleDetails = System.Text.Json.JsonSerializer.Deserialize<ModuleDetails>(responseBody, new System.Text.Json.JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                });

                // Return a list containing the single TestLog object if deserialization was successful, otherwise return an empty list
                return moduleDetails ?? new ModuleDetails();
            }
            catch (Exception ex)
            {
                // Handle any exceptions that occur during the request or deserialization
                // You can log the exception or take other necessary actions
                _logger.LogError(ex.Message, projectId);

                // Console.WriteLine($"An error occurred: {ex.Message}");
                return new ModuleDetails();  // Return an empty list as a fallback
            }
        }

        private Dictionary<int, List<int>> batchedTestCaseIds;

        public Dictionary<int, List<int>> ExtractTestCaseIdsAndRemaining(List<LinkedTestCasesObject> allLinkedTestCases)
        {
            // Initialize the dictionary
            batchedTestCaseIds = new Dictionary<int, List<int>>();

            // Total number of test cases
            int totalTestCases = allLinkedTestCases.Count;

            // Process the test cases in batches of 10
            int batchNumber = 1;
            for (int i = 0; i < totalTestCases; i += 10)
            {
                // Select a batch of 10 or less if remaining
                List<int> currentBatch = allLinkedTestCases.Skip(i).Take(10).Select(tc => tc.id).ToList();

                // Add the batch to the dictionary with the batch number as key
                batchedTestCaseIds.Add(batchNumber, currentBatch);

                // Increment batch number
                batchNumber++;
            }

            // Return the dictionary with all batches
            return batchedTestCaseIds;
        }

        [HttpGet]
        public async Task<IActionResult> FetchBatchTestCaseDetails([FromQuery] int batchNumber, [FromQuery] string actionType)
        {
            var testCaseDetailsList = new TestCaseDetails();

            try
            {
                // Retrieve batchedTestCaseIds from TempData
                var batchedTestCaseIdsJson = TempData["BatchedTestCaseIds"] as string;

                var batchedTestCaseIds = System.Text.Json.JsonSerializer.Deserialize<Dictionary<int, List<int>>>(batchedTestCaseIdsJson);
                //var batchedTestCaseIds = FetchTestCasesBatch(reqId);

                var TotalBatches = batchedTestCaseIds.Count;
                var LastBatchTestCases = batchedTestCaseIds[TotalBatches].Count;
                var TotalTestCases = ((TotalBatches - 1) * 10) + LastBatchTestCases;
                if (actionType == "Pagination")
                {
                    var testCaseIds = batchedTestCaseIds[batchNumber];
                    testCaseDetailsList = await FetchTestCaseFromIds(testCaseIds);
                    testCaseDetailsList.totalEntries = TotalTestCases;
                    testCaseDetailsList.totalBatches = TotalBatches;
                    testCaseDetailsList.pageNumber = batchNumber;
                }
                if (actionType == "Create")
                {
                    if (batchedTestCaseIds.ContainsKey(batchNumber))
                    {
                        var testCaseIds = batchedTestCaseIds[TotalBatches];
                        testCaseDetailsList = await FetchTestCaseFromIds(testCaseIds);
                        testCaseDetailsList.totalEntries = TotalTestCases;
                        testCaseDetailsList.totalBatches = TotalBatches;
                        testCaseDetailsList.pageNumber = batchNumber;
                    }
                    else
                    {
                        var testCaseIds = batchedTestCaseIds[batchNumber + 1];
                        testCaseDetailsList = await FetchTestCaseFromIds(testCaseIds);
                        testCaseDetailsList.totalEntries = TotalTestCases;
                        testCaseDetailsList.totalBatches = TotalBatches;
                        testCaseDetailsList.pageNumber = batchNumber;
                    }
                }
                if (actionType == "Unlink")
                {
                    if (batchedTestCaseIds.ContainsKey(batchNumber))
                    {
                        var testCaseIds = batchedTestCaseIds[batchNumber];
                        testCaseDetailsList = await FetchTestCaseFromIds(testCaseIds);
                        testCaseDetailsList.totalEntries = TotalTestCases;
                        testCaseDetailsList.totalBatches = TotalBatches;
                        if (LastBatchTestCases < 2)
                        {
                            batchNumber = batchNumber - 1;
                        }
                        testCaseDetailsList.pageNumber = batchNumber;
                    }
                    else
                    {
                        var testCaseIds = batchedTestCaseIds[batchNumber - 1];
                        testCaseDetailsList = await FetchTestCaseFromIds(testCaseIds);
                        testCaseDetailsList.totalEntries = TotalTestCases;
                        testCaseDetailsList.totalBatches = TotalBatches;
                        testCaseDetailsList.pageNumber = batchNumber;
                    }
                }
                // Store batchedTestCaseIds in TempData
                TempData.Keep();

                return PartialView("_TestCaseList", testCaseDetailsList);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, projectId);
                return Json(new { success = false, message = ex.Message });
            }
        }

        public async Task<TestCaseDetails> FetchTestCaseFromIds(List<int> testCaseIds)
        {
            try
            {
                var httpClient = _httpClientFactory.CreateClient();

                // Construct the query string for the test case IDs
                var query = string.Join(" or ", testCaseIds.Select(id => $"'ID' = {id}"));

                var request = new HttpRequestMessage(HttpMethod.Post, $"{BaseUrl}/search");

                var token = ConfigSettings.Token;
                // Add the Authorization header with the bearer token
                request.Headers.Add("Authorization", token);

                var requestContent = new StringContent(
                    "{\r\n    \"object_type\": \"test-cases\",\r\n    \"fields\": [\"*\"],\r\n    \"query\": \"" + query + "\"\r\n}",
                    Encoding.UTF8,
                    "application/json"
                );
                request.Content = requestContent;

                var response = await httpClient.SendAsync(request);

                // Ensure the response was successful
                response.EnsureSuccessStatusCode();

                // Read the response body as a string
                var responseBody = await response.Content.ReadAsStringAsync();

                // Deserialize the response body into a TestCaseDetails object
                var testCaseDetails = System.Text.Json.JsonSerializer.Deserialize<TestCaseDetails>(responseBody, new System.Text.Json.JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                });

                // Return the deserialized test case details or an empty object if null
                return testCaseDetails ?? new TestCaseDetails();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, projectId);
                return new TestCaseDetails(); // Return an empty object as a fallback
            }
        }

        private (List<string> TestCaseLinks, List<string> RemainingLinks) ExtractTestCaseLinksAndRemaining(List<LinkedTestCasesObject> AllLinkedTestCases)
        {
            // Initialize the lists
            List<string> testCaseLinks = new List<string>();
            List<string> remainingLinks = new List<string>();

            // Process the first 6 test cases
            foreach (var testCase in AllLinkedTestCases.Take(6))
            {
                var testCaseLink = testCase.self;
                testCaseLinks.Add(testCaseLink);
            }

            // Get the remaining test cases
            remainingLinks = AllLinkedTestCases.Skip(6).Select(tc => tc.self).ToList();

            // Return both lists as a tuple
            return (testCaseLinks, remainingLinks);
        }


        public async Task<string> FetchModules()
        {
            try
            {
                var httpClient = _httpClientFactory.CreateClient();

                // Create a new HTTP GET request to the API endpoint 
                var request = new HttpRequestMessage(HttpMethod.Get, $"{BaseUrl}/modules/{moduleProjectId}?expand=descendants");
                var token = ConfigSettings.Token;
                // Add the Authorization header with the bearer token 
                request.Headers.Add("Authorization", token);

                // Send the request and await the response 
                var response = await httpClient.SendAsync(request);

                // Ensure the response was successful 
                response.EnsureSuccessStatusCode();

                // Read the response content as a string 
                if (response.StatusCode.ToString() == "OK")
                {
                    //var responseBody2 = await response.Content.ReadAsByteArrayAsync();
                    //Console.WriteLine(responseBody2.);
                    var responseBody = await response.Content.ReadAsStringAsync();
                    var allfeatures = JObject.Parse(responseBody);

                    //Clearing if any existing requirements
                    Allrequirements.Clear();

                    return responseBody;
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, projectId);

            }
            return "";
        }


        public async Task<JsonResult> RenderRequirementsData(List<Requirement> requirementsModel, int totalRec = 0, string start = null)
        {
            try
            {


                var drawable = Request.Form["draw"].FirstOrDefault();
                //var start = Request.Form["start"].FirstOrDefault();
                var length = Request.Form["length"].FirstOrDefault();
                //var sortColumn = Request.Form["columns[" + Request.Form["order[0][column]"].FirstOrDefault() + "][name]"].FirstOrDefault();


                var sortColumnDirection = Request.Form["order[0][dir]"].FirstOrDefault();
                var searchValue = Request.Form["search[value]"].FirstOrDefault();
                int pageSize = length != null ? Convert.ToInt32(length) : 0;
                int skip = start != null ? Convert.ToInt32(start) : 0;
                //int skip =  0;
                var data = (from requirementData in requirementsModel select requirementData);
                //sorting
                //if (!string.IsNullOrEmpty(sortColumn) && !string.IsNullOrEmpty(sortColumnDirection))
                //{
                //    data = data.AsQueryable().OrderBy(sortColumn + " " + sortColumnDirection);
                //}
                //searching
                //if (!string.IsNullOrWhiteSpace(searchValue))
                //{
                //    data = data.Where(e => e.pid.Contains(searchValue) || e.name.Contains(searchValue) || e.properties[4].field_value.Contains(searchValue));
                //}
                //int totalRecord = data.Count();
                int totalRecord = totalRec;
                //var cData = data.Skip(skip).Take(pageSize).ToList();
                var cData = data.Take(pageSize).ToList();

                var jsonData = new
                {
                    draw = drawable,
                    recordsFiltered = totalRecord,
                    recordsTotal = totalRecord,
                    data = cData

                };
                if (jsonData != null)
                {
                    return new JsonResult(jsonData);
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, projectId);
            }
            return new JsonResult("");
        }
        public async Task<JsonResult> SearchRequirement(string? qdata, string? moduleQuery, string? teamQuery, string moduleName, string modulePid, int pageSize = 10)
        {
            try
            {
                _logger.LogInformation("Entered SearchRequirement method.", projectId);

                var start = Request.Form["start"].FirstOrDefault() ?? "0";
                _logger.LogInformation($"Start parameter: {start}", projectId);

                int currentPage = (Convert.ToInt32(start) / pageSize) + 1;

                string pid = "", name = "null", linkId = "", query = "";
                if (!string.IsNullOrEmpty(qdata))
                {
                    if (qdata.ToUpper().StartsWith("RQ-"))
                    {
                        pid = qdata.ToUpper().Trim();
                        query = $"'id' = '{pid}'";
                    }
                    else if (qdata.All(char.IsDigit))
                    {
                        linkId = qdata;
                        query = $"'Link ID' = '{linkId}'";
                    }
                    else
                    {
                        name = qdata;
                        query = $"'name' ~ '{name}'";
                    }
                }
                else
                {
                    if (!string.IsNullOrEmpty(teamQuery))
                    {
                        query = $"{teamQuery} and {moduleQuery}";
                    }
                    else
                    {
                        query = moduleQuery ?? moduleQuery;
                    }

                }

                _logger.LogInformation($"Constructed query: {query}", projectId);


                var httpClient = _httpClientFactory.CreateClient();
                var request = new HttpRequestMessage(HttpMethod.Post, $"{BaseUrl}/search?pageSize={pageSize}&page={currentPage}");

                var token = ConfigSettings.Token;
                if (string.IsNullOrEmpty(token))
                {
                    throw new Exception("Authorization token is missing.");
                }
                request.Headers.Add("Authorization", token);

                // Construct request body
                var requestBody = new
                {
                    object_type = "requirements",
                    fields = new string[] { "*" },
                    query = query
                };
                var content = new StringContent(JsonConvert.SerializeObject(requestBody), Encoding.UTF8, "application/json");

                request.Content = content;

                _logger.LogInformation($"Request content: {await content.ReadAsStringAsync()}", projectId);


                var response = await httpClient.SendAsync(request);
                if (response.IsSuccessStatusCode)
                {
                    var responseBody = await response.Content.ReadAsStringAsync();
                    var ObjectData = JObject.Parse(responseBody);
                    var filterObj = JObject.Parse(responseBody)["items"].ToString();
                    var responseData = Newtonsoft.Json.JsonConvert.DeserializeObject<List<Requirement>>(filterObj);

                    if (responseData != null)
                    {
                        // Extract total count from the response. Adjust the key based on your actual response structure.
                        var totalCount = ObjectData["total"]?.Value<int>();

                        var searchResponse = new
                        {
                            Items = responseData,
                            TotalCount = totalCount
                        };
                        _logger.LogInformation($"Request content: {searchResponse}", projectId);
                        return new JsonResult(searchResponse);
                    }
                    else
                    {
                        _logger.LogError("Deserialization of response data failed.", projectId);
                    }

                }
                else
                {
                    // Log detailed error if response is not successful
                    _logger.LogError($"Error response status: {response.StatusCode}. Content: {await response.Content.ReadAsStringAsync()}", projectId);
                }
            }
            catch (Exception ex)
            {
                _logger.LogError($"Error in SearchRequirement: {ex.Message} | StackTrace: {ex.StackTrace}", projectId);
            }

            return new JsonResult(null);
        }

        public async Task<JsonResult> FetchTeamValues()
        {

            try
            {
                var teamvalues = await _requirementFieldAPI.FetchTeamField();
                //var d= new Json(teamvalues).ToString();
                return new JsonResult(teamvalues);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, projectId);

            }
            return new JsonResult(null);
        }

        #region Added on 03-07-2024
        private async Task<LinkedTestCases> FetchLinkedTestCases(int reqId)
        {
            try
            {
                var httpClient = _httpClientFactory.CreateClient();

                var request = new HttpRequestMessage(HttpMethod.Get, $"{BaseUrl}/linked-artifacts?type=requirements&ids={reqId}");
                var token = ConfigSettings.Token;
                // Add the Authorization header with the bearer token 
                request.Headers.Add("Authorization", token);
                var content = new StringContent("", null, "text/plain");
                request.Content = content;
                var response = await httpClient.SendAsync(request);

                // Ensure the response was successful
                response.EnsureSuccessStatusCode();


                // Read the response body as a string
                var responseBody = await response.Content.ReadAsStringAsync();
                //if (responseBody.Length > 2)
                //{
                string modifiedresponseBody = responseBody.Substring(1, responseBody.Length - 2);

                // Deserialize the response body into a single TestLog object
                var linkedTestCases = System.Text.Json.JsonSerializer.Deserialize<LinkedTestCases>(modifiedresponseBody, new System.Text.Json.JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                });


                if (linkedTestCases?.objects != null)
                {
                    linkedTestCases.objects.RemoveAll(tc => !tc.pid.StartsWith("TC"));
                }

                //}
                // Return a list containing the single TestLog object if deserialization was successful, otherwise return an empty list
                return linkedTestCases != null ? linkedTestCases : new LinkedTestCases();

            }
            catch (Exception ex)
            {
                // Handle any exceptions that occur during the request or deserialization
                // You can log the exception or take other necessary actions
                _logger.LogError(ex.Message, projectId);

                // Console.WriteLine($"An error occurred: {ex.Message}");
                return new LinkedTestCases(); // Return an empty list as a fallback
            }
        }
        private async Task<List<TestCaseDetails>> FetchTestCaseFromLinks(List<string> hrefs)
        {
            var allTestCaseDetails = new List<TestCaseDetails>();

            foreach (var href in hrefs)
            {
                try
                {
                    var httpClient = _httpClientFactory.CreateClient();
                    var request = new HttpRequestMessage(HttpMethod.Get, href);
                    var token = ConfigSettings.Token;
                    // Add the Authorization header with the bearer token 
                    request.Headers.Add("Authorization", token);

                    var response = await httpClient.SendAsync(request);

                    if (response.IsSuccessStatusCode)
                    {
                        var responseBody = await response.Content.ReadAsStringAsync();
                        var testCaseDetails = System.Text.Json.JsonSerializer.Deserialize<TestCaseDetails>(responseBody, new JsonSerializerOptions
                        {
                            PropertyNameCaseInsensitive = true
                        });

                        if (testCaseDetails != null)
                        {
                            allTestCaseDetails.Add(testCaseDetails);
                        }
                    }
                    //else
                    //{
                    //    _logger.LogError(ex.Message, projectId}
                    //");
                    //}
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex.Message, projectId);
                    // Console.WriteLine($"An error occurred: {ex.Message}");
                }
            }

            return allTestCaseDetails;
        }

        public async Task<IActionResult> TestCaseDetails(string id, string req_pid, string req_name, bool viewOnly=false)
        {
            try
            {
                ViewBag.viewOnly= viewOnly;

                // Create an instance of the ViewModel
                var viewModel = new TestCaseDetailsViewModel
                {
                    RequirementsPid = req_pid,
                    RequirementsName = req_name
                };

                // Fetch test case steps
                var testCaseSteps = await FetchTesCaseSteps(id);
                if (testCaseSteps != null && testCaseSteps.precondition != null)
                {
                    testCaseSteps.precondition = StripHtml(testCaseSteps.precondition);
                }
                // Strip HTML from each test step's description and expected value if they exist
                if (testCaseSteps != null && testCaseSteps.test_steps != null)
                {
                    foreach (var step in testCaseSteps.test_steps)
                    {
                        //step.description = StripHtml(step.description); // Clean HTML from description
                        step.description = step.description; // Clean HTML from description
                        //step.expected = StripHtml(step.expected);
                        step.expected = step.expected;
                    }
                }
                viewModel.TestCaseSteps = testCaseSteps;

                // Fetch the required field values
                viewModel.AutomationFieldValues = await FetchFieldValues(AutomationID);
                viewModel.StatusFieldValues = await FetchFieldValues(StatusID);
                viewModel.TypeFieldValues = await FetchFieldValues(TypeID);
                viewModel.AssignedToFieldValues = await FetchFieldValues(AssignedToID);
                viewModel.NonQaUserFieldValues = await FetchFieldValues(NonQaUserID);
                viewModel.PriorityFieldValues = await FetchFieldValues(PriorityID);
                viewModel.UATCategoryFieldValues = await FetchUATCategory(UATCategoryID);

                // Pass the ViewModel to the view
                return PartialView("_TestCaseDetails", viewModel);
            }
            catch (Exception ex)
            {
                // Handle any other unforeseen exceptions
                _logger.LogError(ex.Message, projectId);
                throw;
            }
        }

        private string StripHtml(string input)
        {
            if (input == null)
            {
                return string.Empty; // or throw an exception, depending on your needs
            }

            return Regex.Replace(input, "<.*?>", string.Empty);
        }
        private async Task<TestCaseSteps> FetchTesCaseSteps(string id)
        {
            try
            {
                var httpClient = _httpClientFactory.CreateClient();

                var request = new HttpRequestMessage(HttpMethod.Get, $"{BaseUrl}/test-cases/{id}?expand=teststep");
                var token = ConfigSettings.Token;
                // Add the Authorization header with the bearer token 
                request.Headers.Add("Authorization", token);
                var content = new StringContent("", null, "text/plain");
                request.Content = content;
                var response = await httpClient.SendAsync(request);

                // Ensure the response was successful
                response.EnsureSuccessStatusCode();


                // Read the response body as a string
                var responseBody = await response.Content.ReadAsStringAsync();

                // Deserialize the response body into a single TestLog object
                var testCaseSteps = System.Text.Json.JsonSerializer.Deserialize<TestCaseSteps>(responseBody, new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                });

                // Return a list containing the single TestLog object if deserialization was successful, otherwise return an empty list
                return testCaseSteps != null ? testCaseSteps : new TestCaseSteps();

            }
            catch (Exception ex)
            {
                // Handle any exceptions that occur during the request or deserialization
                // You can log the exception or take other necessary actions
                _logger.LogError(ex.Message, projectId);

                // Console.WriteLine($"An error occurred: {ex.Message}");
                return new TestCaseSteps(); // Return an empty list as a fallback
            }
        }

        #endregion

        [HttpGet]
        public async Task<IActionResult> GetAssignToOptions()
        {
            try
            {


                string responseBody = await _testCaseFieldsAPI.FetchAssignedToOptions();
                return Ok(responseBody);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, projectId);
                return StatusCode(500, "Failed to fetch Priority options.");
            }
        }

        [HttpGet]
        public async Task<IActionResult> GetNonQaUserOptions()
        {
            try
            {
                // Fetch the response from API
                string responseBody = await _testCaseFieldsAPI.FetchNonQaUserOptions();

                // Parse the JSON response to JArray and filter
                var jsonArray = JArray.Parse(responseBody);
                var activeUserOptions = jsonArray.Where(x => (bool)x["is_active"]).ToList();

                // Convert the filtered list back to a string
                string filteredResponseBody = JsonConvert.SerializeObject(activeUserOptions);

                // Return the filtered list as JSON
                return Ok(filteredResponseBody);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, projectId);
                return StatusCode(500, "Failed to fetch Priority options.");
            }
        }


        [HttpGet]
        public async Task<IActionResult> GetPriorityOptions()
        {
            try
            {

                string responseBody = await _testCaseFieldsAPI.FetchPriorityOptions();
                return Ok(responseBody);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, projectId);
                return StatusCode(500, "Failed to fetch Assign To options.");
            }
        }

        [HttpPost]
        public async Task<IActionResult> CreateTestCaseMiddleware(int reqID, [FromBody] List<TestCaseData> testCaseDataList, int pageNumber)
        {
            var createdTestCaseIds = new List<string>();

            try
            {
                foreach (var testCaseData in testCaseDataList)
                {
                    // Create each test case and get its ID
                    var createdTestCaseId = await CreateTestCaseAndGetId(testCaseData);
                    createdTestCaseIds.Add(createdTestCaseId);
                }

                // After all test cases are created, send the list of IDs to LinkTestCasesAsync
                var linkResponse = await LinkTestCasesAsync(reqID, createdTestCaseIds, pageNumber);
                var testCaseDetailsList = System.Text.Json.JsonSerializer.Deserialize<TestCaseDetails>(linkResponse);
                return PartialView("_TestCaseList", testCaseDetailsList);
                //return Ok(linkResponse); // Return success response or whatever is appropriate
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, projectId);
                return StatusCode(500, "Failed to create and link test cases.");
            }
        }

        private async Task<string> CreateTestCaseAndGetId(TestCaseData testCaseData)
        {
            try
            {
                var httpClient = _httpClientFactory.CreateClient();
                var request = new HttpRequestMessage(HttpMethod.Post, $"{BaseUrl}/test-cases");
                var token = ConfigSettings.Token;
                // Add the Authorization header with the bearer token
                request.Headers.Add("Authorization", token);
                var payload = JsonConvert.SerializeObject(testCaseData);
                var content = new StringContent(JsonConvert.SerializeObject(testCaseData), Encoding.UTF8, "application/json");
                request.Content = content;

                var response = await httpClient.SendAsync(request);
                response.EnsureSuccessStatusCode();

                string responseBody = await response.Content.ReadAsStringAsync();
                var responseObject = JsonConvert.DeserializeObject<ResponseObject>(responseBody);
                return responseObject.Id;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, projectId);
                throw new Exception("Failed to create test case.");
            }
        }

        private async Task<string> LinkTestCasesAsync(int reqID, List<string> testCaseIds, int pageNumber)
        {
            try
            {
                var httpClient = _httpClientFactory.CreateClient();
                var testCaseIdsJson = JsonConvert.SerializeObject(testCaseIds);

                var request = new HttpRequestMessage(HttpMethod.Post, $"{BaseUrl}/requirements/{reqID}/link?type=test-cases");
                var token = ConfigSettings.Token;
                // Add the Authorization header with the bearer token
                request.Headers.Add("Authorization", token);

                var content = new StringContent(testCaseIdsJson, Encoding.UTF8, "application/json");
                request.Content = content;

                var response = await httpClient.SendAsync(request);
                if (response.IsSuccessStatusCode)
                {
                    var testCaseDetailsList = await FetchTestCasesBatch(reqID, pageNumber);
                    var testCaseDetailsListString = System.Text.Json.JsonSerializer.Serialize(testCaseDetailsList);
                    return testCaseDetailsListString;
                }
                else
                {
                    string responseBody = await response.Content.ReadAsStringAsync();
                    return responseBody;
                }

                //response.EnsureSuccessStatusCode();

            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, projectId);
                throw new Exception("Failed to link test cases.");
            }
        }

        [HttpGet]
        private async Task<List<FieldValues>> FetchFieldValues(int fieldID)
        {


            try
            {
                var responseBody = await _commonAPI.FetchFields(fieldID, "test-cases");

                var fieldValues = System.Text.Json.JsonSerializer.Deserialize<List<FieldValues>>(responseBody, new System.Text.Json.JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                });

                if (fieldValues == null)
                {
                    Console.WriteLine("Deserialization resulted in null.");
                    return new List<FieldValues>();
                }

                // Filter fieldValues where is_active is true and reassign it back to the same model
                fieldValues = fieldValues.Where(fv => fv.is_active).ToList();

                return fieldValues;
            }
            catch (System.Text.Json.JsonException jsonEx)
            {
                _logger.LogError(jsonEx.Message, projectId);
                return new List<FieldValues>();
            }
            catch (Exception ex)
            {
                // Handle any other unforeseen exceptions
                _logger.LogError(ex.Message, projectId);
                return new List<FieldValues>();
            }
        }

        [HttpGet]
        private async Task<List<UATCategory>> FetchUATCategory(int fieldID)
        {
            try
            {
                var responseBody = await _testStepsFieldsAPI.FetchUATCategoryValue();
                var categoryOptions = System.Text.Json.JsonSerializer.Deserialize<List<UATCategory>>(responseBody);

                // Filter the list to include only active categories
                var activeCategories = categoryOptions
                    .Where(category => category.is_active)  // Check if is_active is true
                    .ToList();

                // Return the filtered list of active categories
                return activeCategories;

            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, projectId);
                return new List<UATCategory>();
            }
        }

        [HttpPut]
        public async Task<ActionResult> GetDataForTestCases()
        {
            var formData = Request.Form;

            int testCaseId = int.Parse(formData["testCaseId"]);
            string testCaseName = formData["testCaseName"];
            string assignedToFieldId = formData["assignedToFieldId"];
            string nonQaUserFieldId = formData["nonQaUserFieldId"];
            string priorityFieldId = formData["priorityFieldId"];
            string typeFieldId = formData["typeFieldId"];
            string automationFieldId = formData["automationFieldId"];
            string statusFieldId = formData["statusFieldId"];
            string assignedTo = formData["assignedTo"];
            string nonQaUser = formData["nonQaUser"];
            string priority = formData["priority"];
            string type = formData["type"];
            string automation = formData["automation"];
            string status = formData["status"];
            string description = formData["description"];
            string precondition = formData["precondition"];
            string testStepsJson = formData["testSteps"];
            var testSteps = JsonConvert.DeserializeObject<List<TestStep>>(testStepsJson);

            if (testSteps != null && testSteps.Count > 0)
            {
                foreach (var step in testSteps)
                {
                    if (step.called_test_case != null)
                    {
                        if (step.called_test_case.version == null)
                        {
                            var approvedTestCase = await ApproveTestCase(step.called_test_case.id);
                        }
                    }
                }
            }

            var contentBuilder = new StringBuilder();
            contentBuilder.Append("{");
            contentBuilder.Append("\"name\":\"" + testCaseName + "\",");
            contentBuilder.Append("\"properties\":[");
            contentBuilder.Append("{\"field_id\":\"" + assignedToFieldId + "\",\"field_value\":\"[" + assignedTo + "]\"},");
            contentBuilder.Append("{\"field_id\":\"" + nonQaUserFieldId + "\",\"field_value\":\"" + nonQaUser + "\"},");
            contentBuilder.Append("{\"field_id\":\"" + priorityFieldId + "\",\"field_value\":\"" + priority + "\"},");
            //contentBuilder.Append("{\"field_id\":\"" + typeFieldId + "\",\"field_value\":\"" + type + "\"},");
            contentBuilder.Append("{\"field_id\":\"" + automationFieldId + "\",\"field_value\":\"" + automation + "\"},");
            if (type != null && type != "")
            {
                contentBuilder.Append("{\"field_id\":\"" + typeFieldId + "\",\"field_value\":\"" + type + "\"},");
            }
            contentBuilder.Append("{\"field_id\":\"" + statusFieldId + "\",\"field_value\":\"" + status + "\"}");
            contentBuilder.Append("],");
            contentBuilder.Append("\"description\":\"" + description + "\",");
            contentBuilder.Append("\"precondition\":\"" + precondition + "\",");

            if (testSteps != null && testSteps.Count > 0)
            {
                contentBuilder.Append("\"test_steps\":[");
                foreach (var step in testSteps)
                {
                    contentBuilder.Append("{");
                    contentBuilder.Append("\"id\":\"" + step.id + "\",");
                    contentBuilder.Append("\"description\":\"" + step.description + "\",");
                    contentBuilder.Append("\"expected\":\"" + step.expected + "\",");
                    contentBuilder.Append("\"order\":\"" + step.order + "\",");

                    // Check for called_test_case
                    if (step.called_test_case != null)
                    {
                        contentBuilder.Append("\"called_test_case\":{");
                        contentBuilder.Append("\"id\":\"" + step.called_test_case.id + "\",");
                        contentBuilder.Append("\"customFieldInfo\":[]");
                        contentBuilder.Append("},");
                    }
                    else
                    {
                        if (step.customFieldInfo != null && step.customFieldInfo.Count > 0)
                        {
                            bool hasZeroValue = step.customFieldInfo.Any(field => field.value == "0");

                            if (hasZeroValue)
                            {
                                // If any field.value is 0, set customFieldInfo to an empty array
                                contentBuilder.Append("\"customFieldInfo\":[],");
                            }
                            else
                            {
                                contentBuilder.Append("\"customFieldInfo\":[");
                                foreach (var field in step.customFieldInfo)
                                {
                                    contentBuilder.Append("{");
                                    contentBuilder.Append("\"id\":\"" + field.id + "\",");
                                    contentBuilder.Append("\"value\":\"" + field.value + "\"");
                                    contentBuilder.Append("},");
                                }
                                contentBuilder.Remove(contentBuilder.Length - 1, 1); // Remove trailing comma
                                contentBuilder.Append("],");
                            }
                        }

                    }

                    contentBuilder.Remove(contentBuilder.Length - 1, 1); // Remove trailing comma
                    contentBuilder.Append("},");
                }
                contentBuilder.Remove(contentBuilder.Length - 1, 1); // Remove trailing comma
                contentBuilder.Append("]");
            }
            else
            {
                contentBuilder.Append("\"test_steps\":[]");
            }

            contentBuilder.Append("}");

            string jsonString = contentBuilder.ToString();

            using (var client = new HttpClient())
            {
                var requestUrl = $"{BaseUrl}/test-cases/{testCaseId}";
                var apiRequest = new HttpRequestMessage(HttpMethod.Put, requestUrl);

                var token = ConfigSettings.Token;
                // Add the Authorization header with the bearer token
                apiRequest.Headers.Add("Authorization", token);
                apiRequest.Content = new StringContent(contentBuilder.ToString(), Encoding.UTF8, "application/json");

                var response = await client.SendAsync(apiRequest);

                if (response.IsSuccessStatusCode)
                {
                    string result = await response.Content.ReadAsStringAsync();
                    return Json(new { success = true, message = "Data saved successfully", result = result });
                }
                else
                {
                    string error = await response.Content.ReadAsStringAsync();
                    return Json(new { success = false, message = "Error saving data", error = error });
                }
            }
        }


        [HttpDelete]
        public async Task<ActionResult> UnlinkTestCase(int tcID, int reqID, int pageNumber)
        {
            var httpClient = _httpClientFactory.CreateClient();
            var request = new HttpRequestMessage(HttpMethod.Delete, $"{BaseUrl}/requirements/{reqID}/link?type=test-cases");
            var token = ConfigSettings.Token;
            // Add the Authorization header with the bearer token
            request.Headers.Add("Authorization", token);

            // Create the JSON content with the tcID
            var content = new StringContent($"[\"{tcID}\"]", Encoding.UTF8, "application/json");
            request.Content = content;

            // Send the request
            var response = await httpClient.SendAsync(request);

            // Ensure the response indicates success
            if (response.IsSuccessStatusCode)
            {
                //var responseContent = await response.Content.ReadAsStringAsync();
                //await FetchTestCasesBatch(reqID);
                //return Json(new { success = true, response = responseContent });
                var testCaseDetailsList = await FetchTestCasesBatch(reqID, pageNumber);
                return PartialView("_TestCaseList", testCaseDetailsList);
            }
            else
            {
                var errorContent = await response.Content.ReadAsStringAsync();
                return Json(new { success = false, error = errorContent });
            }
        }

        [HttpGet]
        public async Task<IActionResult> SearchTestCases(string query)
        {
            if (string.IsNullOrEmpty(query))
            {
                return BadRequest("Query is required.");
            }

            try
            {
                using (var client = new HttpClient())
                {
                    var request = new HttpRequestMessage(HttpMethod.Get, $"{BaseUrl}/test-cases/{query}");
                    var token = ConfigSettings.Token;
                    // Add the Authorization header with the bearer token
                    request.Headers.Add("Authorization", token);

                    var response = await client.SendAsync(request);

                    if (response.StatusCode == System.Net.HttpStatusCode.NotFound)
                    {
                        return null; // Return null if the test case is not found
                    }

                    response.EnsureSuccessStatusCode();

                    var content = await response.Content.ReadAsStringAsync();
                    // Assuming the API returns JSON, deserialize it if necessary
                    var result = Newtonsoft.Json.JsonConvert.DeserializeObject<TCItem>(content);

                    return Ok(result);
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, projectId);
                return StatusCode((int)Response.StatusCode, "Error fetching test case details: " + ex.Message);
            }

        }


        [HttpPut]
        public async Task<string> ApproveTestCase(int testCaseId)
        {
            try
            {
                var httpClient = _httpClientFactory.CreateClient();
                var request = new HttpRequestMessage(HttpMethod.Put, $"{BaseUrl}/test-cases/{testCaseId}/approve");
                var token = ConfigSettings.Token;
                // Add the Authorization header with the bearer token 
                request.Headers.Add("Authorization", token);
                var response = await httpClient.SendAsync(request);
                response.EnsureSuccessStatusCode();

                var responseBody = await response.Content.ReadAsStringAsync();
                return responseBody;
            }
            catch (Exception ex)
            {
                // Handle any other unforeseen exceptions
                _logger.LogError(ex.Message, projectId);
                throw new Exception("Simulated from ApproveTestCase Method");

                return "";
            }
        }

    }


}