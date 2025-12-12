using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Net.Http.Headers;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;
using System.Net;
using System.Net.Http;
using System.Reflection;
using System.Reflection.Metadata;
using System.Security.Cryptography.Xml;
using System.Text;
using System.Text.Json;
using UAT_NextProj.Common_API;
using UAT_NextProj.Helper;
using UAT_NextProj.Models;
using UAT_NextProj.ViewModels;


namespace UAT_NextProj.Controllers
{
    [Authorize(Policy = "AdminOnly")]
    public class QTestController : BaseController
    {

        private readonly IHttpClientFactory _httpClientFactory;
        private readonly CommonLogger _logger;
        private string BaseUrl;
        private int projectId;
        private int NonQAUsersID;
        private int QAUsersID;
        private int StatusID;
        private int CreatedByID;
        private int UATCategoryID;
        private int moduleProjectId;
        private string? releaseIds;
        private string[]? releaseId;
        private readonly TestRunFieldsAPI _testRunFieldsAPI;
        private readonly TestStepsFieldsAPI _testStepsFieldsAPI;
        private readonly DefectFieldAPI _defectFieldAPI;
        public QTestController(IHttpClientFactory httpClientFactory, CommonLogger commonLogger, TestRunFieldsAPI testRunFieldsAPI, TestStepsFieldsAPI testStepsFieldsAPI, DefectFieldAPI defectFieldAPI)
        {
            _testRunFieldsAPI = testRunFieldsAPI;
            _httpClientFactory = httpClientFactory;
            _testStepsFieldsAPI = testStepsFieldsAPI;
            _defectFieldAPI = defectFieldAPI;
            _logger = commonLogger;
            projectId = ConfigSettings.ProjectId;
            BaseUrl = ConfigSettings.BaseUrl;
            NonQAUsersID = TestRunFieldIds.NonQAUsersID;
            QAUsersID = TestRunFieldIds.QAUsersID;
            StatusID = TestRunFieldIds.StatusID;
            CreatedByID = TestRunFieldIds.CreatedByID;
            UATCategoryID = TestStepFieldsId.UATCategoryID;
            //releaseId = _configuration.GetValue<int>("ReleaseId");
            moduleProjectId = ConfigSettings.ModuleProjectId;
            releaseIds = ConfigSettings.ReleaseId;
            releaseId = releaseIds.Split(',');
        }

        #region Logical Methods

        public async Task<IActionResult> Index()
        {
            // List<ResponseApiModel> modules = new List<ResponseApiModel>();
            //var modules = "";
       
            //var project = await FetchProjectModules();
            var releases = await GetReleaseAsync();
            //if (releases != null)
            //{
            //    //foreach (var release in releases)
            //    //{
            //    //    //modules = await FetchModules(release.Value<int>("id"));
            //    //}
            //    var res = await FetchModules(releaseId[0]);
            //    //modules = System.Text.Json.JsonSerializer.Deserialize<List<ResponseApiModel>>(res.Value.ToString());
            //    modules = res.Value.ToString();
            //}

            //var statusOptions = await FetchStatusDropdown();
            //ViewBag.StatusOptions = statusOptions;

            //if (modules == null)
            //{
            //    // For now, let's just return an empty list SSS
            //    // modules = new List<ResponseApiModel>();
            //    modules = null;
            //}
            //// Set ViewBag 
            //ViewBag.TestCycles = modules;
            var project = await GetProjectAsync();
            ViewBag.ProjectName = project;
            ViewBag.Project = project;
            ViewBag.Release = releases;
            ViewData["ActiveTab"] = "ExecuteTab";
            return View();
        }

        [HttpGet]
        public async Task<IActionResult> GetTestCyclesByRelease(int releaseId)
        {
            try
            {
                var response = await FetchModules(releaseId);

                if (response?.Value != null)
                {
                    var modules = response.Value.ToString();
                    return Json(new { success = true, modules });
                }
                else
                {
                    return Json(new { success = false, message = "No modules found for the given release ID." });
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, projectId);
                return StatusCode(500, "An error occurred while fetching test cycles.");
            }
        }


        public async Task<IActionResult> GetTestRunDetails()
        {
            var statusOptions = await FetchStatusDropdown();
            ViewBag.StatusOptions = statusOptions;
            return PartialView("_TestrunDetails");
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

        public async Task<List<JObject>> GetReleaseAsync()
        {
            try
            {
                List<JObject> releases = new List<JObject>();
                foreach (var id in releaseId)
                {
                    var httpClient = _httpClientFactory.CreateClient();
                    var request = new HttpRequestMessage(HttpMethod.Get, $"{BaseUrl}/releases/{id}");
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
                        releases.Add(JObject.Parse(responseBody));

                    }
                }
                return releases;


            }
            catch (Exception ex)
            {
                _logger.LogInformation($"{ex.Message}", projectId);
            }
            return new List<JObject> { new JObject() };
        }

        public async Task<IActionResult> GetAllUsers()
        {
            try
            {
                var nonQAUserresponseBody = await _testRunFieldsAPI.FetchNonQaUsers();
                var allnonQaUsers = System.Text.Json.JsonSerializer.Deserialize<List<FieldValues>>(nonQAUserresponseBody, new System.Text.Json.JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                });

                if (allnonQaUsers == null)
                {
                    Console.WriteLine("Deserialization resulted in null.");
                    return null;
                }

                var QAUserresponseBody = await _testRunFieldsAPI.FetchQaUsers();
                var allQaUsers = System.Text.Json.JsonSerializer.Deserialize<List<FieldValues>>(QAUserresponseBody, new System.Text.Json.JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                });

                if (allQaUsers == null)
                {
                    Console.WriteLine("Deserialization resulted in null.");
                    return null;
                }
                // Return both results in a single JSON object
                return Json(new { allnonQaUsers, allQaUsers });

            }
            catch (Exception ex)
            {
                // Handle any other unforeseen exceptions
                _logger.LogError(ex.Message, projectId);

                throw;
            }
        }

        public async Task<IActionResult> GetTestRuns(int selectedParentId, string selectedParentType, int? page)
        {
            try
            {

                // Fetch test runs from the given suite ID
                var testruns = await FetchTestRuns(selectedParentId, selectedParentType, page ?? 1);
                // Extract testcaseIds from testruns
                var alltestcaseIds = testruns.items.Select(tr => tr.testCaseId).ToList();
                // Call FetchTestRunsByIds method with alltestcaseIds as parameter
                var alltestcasePids = await FetchTestRunsByIds(alltestcaseIds);



                // Return JSON data for the client, as before
                return Json(new { testruns, alltestcasePids, testruns.total, testruns.page });
                //return Json(new { testrunsData , testruns.total , testruns.page , testruns });
            }
            catch (Exception ex)
            {
                // Handle any other unforeseen exceptions
                _logger.LogError(ex.Message, projectId);
                throw;
            }
        }

        public async Task<IActionResult> GetTestLogs(

            [FromQuery(Name = "selectedTestRunId")] int selectedTestRunId,
            [FromQuery(Name = "selectedProjectName")] string selectedProjectName,
            [FromQuery(Name = "selectedReleaseName")] string selectedReleaseName,
            [FromQuery(Name = "selectedTestCycleName")] string selectedTestCycleName,
            [FromQuery(Name = "selectedTestSuiteName")] string selectedTestSuiteName,
            [FromQuery(Name = "SelectedTestRunName")] string SelectedTestRunName,
            [FromQuery(Name = "SelectedTestRunPid")] string SelectedTestRunPid,
            [FromQuery(Name = "SelectedTestRunTestCasePid")] string SelectedTestRunTestCasePid,
            [FromQuery(Name = "SelectedTestRunStatus")] string SelectedTestRunStatus,
            [FromQuery(Name = "SelectedAssignTo")] string SelectedAssignTo,
            [FromQuery(Name = "Precondition")] string Precondition,
            [FromQuery(Name = "TestCaseVersion")] string TestCaseVersion,
            [FromQuery(Name = "TestCaseId")] int TestCaseId,
            //[FromQuery(Name = "testCaseVersionId")] string testCaseVersionId,
            //[FromQuery(Name = "exeStartDate")] string exeStartDate,
            //[FromQuery(Name = "exeEndDate")] string exeEndDate,
            [FromQuery(Name = "isLatestTestLogAvailable")] bool isLatestTestLogAvailable)
        {
            try
            {



                // Create an instance of TestRunData and populate it
                var testRunData = new TestRunData
                {
                    SelectedTestRunId = selectedTestRunId,
                    SelectedProjectName = selectedProjectName,
                    SelectedReleaseName = selectedReleaseName,
                    SelectedTestCycleName = selectedTestCycleName,
                    SelectedTestSuiteName = selectedTestSuiteName,
                    SelectedTestRunName = SelectedTestRunName,
                    SelectedTestRunPid = SelectedTestRunPid,
                    SelectedTestRunTestCasePid = SelectedTestRunTestCasePid,
                    SelectedTestRunStatus = SelectedTestRunStatus,
                    SelectedAssignTo = SelectedAssignTo,
                    Precondition = Precondition,
                    //TestCaseVersion = TestCaseVersion,
                    //testCaseVersionId = testCaseVersionId,
                    //exeStartDate = exeStartDate,
                    //exeEndDate = exeEndDate,
                    //isLatestTestLogAvailable = isLatestTestLogAvailable
                };
                //Approval Test Runs
                if (Convert.ToDouble(TestCaseVersion) % 1 != 0)
                {

                    var approvedTestCase = await ApproveTestCase(TestCaseId);
                }

                if (isLatestTestLogAvailable == false)
                {
                    var testExecutions = await FetchTestExecution(selectedTestRunId);




                    ViewBag.TestExecutions = testExecutions;
                    ViewBag.TestLogs = null;
                    var testSteps = testExecutions[0].test_case.test_steps;

                    // Flatten the test steps and add the IsCalledTestCase property
                    var filteredTestSteps = FlattenTestSteps(testSteps);
                    ViewBag.TestSteps = filteredTestSteps;

                }
                else
                {
                    var testLogs = await FetchTestLogs(selectedTestRunId);
                    var testLogAttachments = await GetTestLogAttachments(testLogs[0].id);
                    ViewBag.TestLogs = testLogs;
                    ViewBag.Attachments = testLogAttachments;
                    ViewBag.TestExecutions = null;
                }

                //// Assign the model to ViewBag
                ViewBag.TestRunData = testRunData;
                var statusOptions = await FetchStatusDropdown();
                ViewBag.StatusOptions = statusOptions;
                var categoryOptions = await FetchUATCategoryDropdown();
                ViewBag.CategoryOptions = categoryOptions;

                //This is New Update

            }
            catch (Exception ex)
            {

                // Handle any other unforeseen exceptions
                _logger.LogError(ex.Message, projectId);

            }
            // Return the view
            return View();

        }
        public async Task<IActionResult> _GetTestLogs(

           [FromQuery(Name = "selectedTestRunId")] int selectedTestRunId,
           [FromQuery(Name = "selectedProjectName")] string selectedProjectName,
           [FromQuery(Name = "selectedReleaseName")] string selectedReleaseName,
           [FromQuery(Name = "selectedTestCycleName")] string selectedTestCycleName,
           [FromQuery(Name = "selectedTestSuiteName")] string selectedTestSuiteName,
           [FromQuery(Name = "SelectedTestRunName")] string SelectedTestRunName,
           [FromQuery(Name = "SelectedTestRunPid")] string SelectedTestRunPid,
           [FromQuery(Name = "SelectedTestRunTestCasePid")] string SelectedTestRunTestCasePid,
           [FromQuery(Name = "SelectedTestRunStatus")] string SelectedTestRunStatus,
           [FromQuery(Name = "SelectedAssignTo")] string SelectedAssignTo,
           [FromQuery(Name = "Precondition")] string Precondition,
           [FromQuery(Name = "TestCaseVersion")] string TestCaseVersion,
           [FromQuery(Name = "TestCaseId")] int TestCaseId,
           //[FromQuery(Name = "testCaseVersionId")] string testCaseVersionId,
           //[FromQuery(Name = "exeStartDate")] string exeStartDate,
           //[FromQuery(Name = "exeEndDate")] string exeEndDate,
           [FromQuery(Name = "isLatestTestLogAvailable")] bool isLatestTestLogAvailable,
           [FromQuery(Name = "businessUser")] string businessUser)
        {
            try
            {
                var testLogsForFirstTime = await FetchTestLogs(selectedTestRunId);
                if (testLogsForFirstTime.Count > 0)
                {
                    isLatestTestLogAvailable = true;
                }

                // Create an instance of TestRunData and populate it
                var testRunData = new TestRunData
                {
                    SelectedTestRunId = selectedTestRunId,
                    SelectedProjectName = selectedProjectName,
                    SelectedReleaseName = selectedReleaseName,
                    SelectedTestCycleName = selectedTestCycleName,
                    SelectedTestSuiteName = selectedTestSuiteName,
                    SelectedTestRunName = SelectedTestRunName,
                    SelectedTestRunPid = SelectedTestRunPid,
                    SelectedTestRunTestCasePid = SelectedTestRunTestCasePid,
                    SelectedTestRunStatus = SelectedTestRunStatus,
                    SelectedAssignTo = SelectedAssignTo,
                    Precondition = Precondition,
                    BusinessUser = businessUser
                    //TestCaseVersion = TestCaseVersion,
                    //testCaseVersionId = testCaseVersionId,
                    //exeStartDate = exeStartDate,
                    //exeEndDate = exeEndDate,
                    //isLatestTestLogAvailable = isLatestTestLogAvailable
                };
                //Approval Test Runs
                if (Convert.ToDouble(TestCaseVersion) % 1 != 0)
                {

                    var approvedTestCase = await ApproveTestCase(TestCaseId);
                }

                if (isLatestTestLogAvailable == false)
                {
                    var testExecutions = await FetchTestExecution(selectedTestRunId);
                    ViewBag.TestExecutions = testExecutions;
                    ViewBag.TestLogs = null;
                    var testSteps = testExecutions[0].test_case.test_steps;

                    // Flatten the test steps and add the IsCalledTestCase property
                    var filteredTestSteps = FlattenTestSteps(testSteps);
                    ViewBag.TestSteps = filteredTestSteps;

                }
                else
                {
                    var testLogs = await FetchTestLogs(selectedTestRunId);
                    ViewBag.TestLogs = testLogs;
                    var testLogAttachments = await GetTestLogAttachments(testLogs[0].id);
                    if (testLogAttachments is OkObjectResult acttachmentOkResult && acttachmentOkResult.Value is not null)
                    {
                        var logAttachmentsJson = acttachmentOkResult.Value;

                        if (logAttachmentsJson != null)
                        {
                            //var defectAttachment = JsonConvert.DeserializeObject<List<Attachment>>(logAttachmentsJson);
                            ViewBag.Attachments = logAttachmentsJson;
                        }
                    }
                    //ViewBag.Attachments = testLogAttachments;
                    ViewBag.TestLogs = testLogs;
                    ViewBag.TestExecutions = null;
                }

                //// Assign the model to ViewBag
                ViewBag.TestRunData = testRunData;
                var statusOptions = await FetchStatusDropdown();
                ViewBag.StatusOptions = statusOptions;
                var categoryOptions = await FetchUATCategoryDropdown();
                ViewBag.CategoryOptions = categoryOptions;

                //This is New Update

            }
            catch (Exception ex)
            {

                // Handle any other unforeseen exceptions
                _logger.LogError(ex.Message, projectId);

            }
            // Return the view
            return PartialView("_GetTestLogs");

        }
        public List<ExecTestStep> FlattenTestSteps(List<ExecTestStep> testSteps, int callTestCaseId = 0, int callTestCaseParentId = 0, string callTestCaseName = "", bool isParentCalledTestCase = false)
        {
            try
            {
                List<ExecTestStep> flattenedSteps = new List<ExecTestStep>();

                foreach (var step in testSteps)
                {
                    // Set properties for current step
                    step.IsCalledTestCase = isParentCalledTestCase;
                    step.CalledTestCaseId = callTestCaseId;
                    step.CalledTestCaseName = callTestCaseName;
                    step.ParentTestStepId = callTestCaseParentId;

                    // Check if the step has a nested called test case
                    if (step.called_test_case != null && step.called_test_case.test_steps != null)
                    {
                        // Recursive call to flatten nested test steps
                        var nestedFlattenedSteps = FlattenTestSteps(step.called_test_case.test_steps, step.called_test_case.id, step.id, step.called_test_case.name, true);

                        // Update ParentTestStepId for nested flattened steps
                        foreach (var nestedStep in nestedFlattenedSteps)
                        {
                            nestedStep.ParentTestStepId = step.id; // Assign current step's ID as ParentTestStepId
                        }

                        // Add nested flattened steps to the main flattened list
                        flattenedSteps.AddRange(nestedFlattenedSteps);
                    }
                    else
                    {
                        // Add the current step to the flattened list
                        flattenedSteps.Add(step);
                    }
                }

                return flattenedSteps;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, projectId);
                throw;
            }
        }

        public async Task<IActionResult> CreateFunc(IFormCollection formData)
        {
            try
            {
                //Access the defect Pids --Kallol Dhar
                string pids = formData["pid"];

                // Access form data values using formData collection
                int selectedTestRunId = Convert.ToInt32(formData["selectedTestRunId"]);
                int testLogId = Convert.ToInt32(formData["testLogId"]);
                int testCaseId = Convert.ToInt32(formData["testCaseId"]);
                int testCaseVersionId = Convert.ToInt32(formData["testCaseVersionId"]);
                string exeStartDate = formData["exeStartDate"];
                //string exeEndDate = formData["exeEndDate"];
                int selectedstatusId = Convert.ToInt32(formData["selectedstatusId"]);
                string selectedstatusName = formData["selectedstatusName"];
                string tableData = formData["tableData"];
                string attachments=formData["attachments"];

                _logger.LogInformation("Inside CreateFunc", projectId);

                // Deserialize the response body to a JObject
                if (testLogId != 0 && testCaseId == 0)
                {
                    if (pids != "null")
                    {
                        var d = DefectLinkToTestLogs(pids, testLogId);

                    }
                    var testlogdata = await UpdateTestLog(selectedTestRunId, testLogId, testCaseVersionId, selectedstatusId, selectedstatusName, exeStartDate, tableData);
                    return Json(testlogdata);
                }
                else
                {
                    var testexecutiondata = await CreateTestLog(selectedTestRunId, testCaseId, testCaseVersionId, selectedstatusId, selectedstatusName, tableData, attachments);
                    if (pids != "null" && testexecutiondata != null)
                    {

                        var jdata = JObject.Parse(testexecutiondata);
                        testLogId = (int)jdata["id"];
                        var d = DefectLinkToTestLogs(pids, testLogId);

                    }
                    return Json(testexecutiondata);
                }

            }
            catch (Exception ex)
            {
                // Handle any other unforeseen exceptions
                _logger.LogError(ex.Message, projectId);
                throw;
            }
        }

        // Function to convert date-time string to ISO 8601 format
        public static string ConvertCurrentTimeToISO()
        {
            // Get the current system time in UTC
            DateTime dateTime = DateTime.Now;

            // Convert the DateTime object to ISO 8601 format with a zero offset (assuming UTC)
            string iso8601Date = dateTime.ToString("yyyy-MM-ddTHH:mm:ss+00:00");

            return iso8601Date;
        }

        #endregion

        #region GET API Call

        [HttpGet]
        private async Task<List<UATCategory>> FetchUATCategoryDropdown()
        {
            try
            {
                var responseBody = await _testStepsFieldsAPI.FetchUATCategoryValue();
                var categoryOptions = System.Text.Json.JsonSerializer.Deserialize<List<UATCategory>>(responseBody);

                // Return the list of allowed values (test run statuses)
                return categoryOptions;

            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, projectId);
                return new List<UATCategory>();
                throw new Exception("Simulated from FetchUATCategoryDropdown Method");
            }
        }

        [HttpGet]
        public async Task<JsonResult> FetchModules(int id)
        {
            try
            {
                var param = new
                {
                    parentId = id,
                    parentType = "release",
                    expand = "descendants",
                    type = "test-cycles"

                };
                // Create an HTTP client using IHttpClientFactory 
                var httpClient = _httpClientFactory.CreateClient();

                // Create a new HTTP GET request to the API endpoint 
                var request = new HttpRequestMessage(HttpMethod.Get, $"{BaseUrl}/test-cycles?parentId={param.parentId}&parentType={param.parentType}&expand={param.expand}");
                //var request = new HttpRequestMessage(HttpMethod.Get, "https://pursuitrnd.qtestnet.com/api/v3/projects/130015/test-cycles?parentId=920054&parentType=release&expand=descendants");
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
                //var modules = System.Text.Json.JsonSerializer.Deserialize<List<ResponseApiModel>>(responseBody);

                // Return the list of allowed values (test run statuses) 
                return new JsonResult(responseBody);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, projectId);
                return new JsonResult(null);
                throw new Exception("Simulated from FetchModules Method");

            }
        }

        [HttpGet]
        private async Task<TestRun> FetchTestRuns(int selectedParentId, string selectedParentType, int page)
        {
            try
            {
                var param = new
                {
                    parentId = selectedParentId,
                    parentType = selectedParentType,
                    pageSize = "10",
                    //page = page,
                    //type = "test-cycles"

                };

                var httpClient = _httpClientFactory.CreateClient();
                var request = new HttpRequestMessage(HttpMethod.Get, $"{BaseUrl}/test-runs?parentId={param.parentId}&parentType={param.parentType}&expand=descendants&pageSize={param.pageSize}&page={page}");
                var token = ConfigSettings.Token;
                // Add the Authorization header with the bearer token 
                request.Headers.Add("Authorization", token);

                var response = await httpClient.SendAsync(request);
                response.EnsureSuccessStatusCode();
                var responseBody = await response.Content.ReadAsStringAsync();

                // Deserialize the response body into a TestRun object
                var testRun = System.Text.Json.JsonSerializer.Deserialize<TestRun>(responseBody, new System.Text.Json.JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                });

                // Return the list of TestRunItem if deserialization was successful, otherwise return an empty list
                return testRun;
            }
            catch (Exception ex)
            {
                // Log or handle any other exceptions
                _logger.LogError(ex.Message, projectId);

                //Console.WriteLine($"An error occurred: {ex.Message}");
                return new TestRun();
                throw new Exception("Simulated from FetchTestRuns Method");
            }
        }

        public async Task<IActionResult> SearchTestRun(string query, int pageSize = 10, int page = 1)
        {
            try
            {
                var start = (page - 1) * pageSize;
                _logger.LogInformation($"Constructed query: {query}", projectId);
                int currentPage = (Convert.ToInt32(start) / pageSize) + 1;

                var httpClient = _httpClientFactory.CreateClient();
                var request = new HttpRequestMessage(HttpMethod.Post, $"{BaseUrl}/search?pageSize={pageSize}&page={currentPage}");

                var token = ConfigSettings.Token;
                if (string.IsNullOrEmpty(token))
                {
                    throw new Exception("Authorization token is missing.");
                }
                request.Headers.Add("Authorization", token);

                var d = "{\r\n    \"object_type\": \"test-runs\",\r\n    \"fields\": [\"*\"],\r\n    \"query\": \"" + query + "\"\r\n}";

                // Construct request body
                var requestContent = new StringContent(
                    "{\r\n    \"object_type\": \"test-runs\",\r\n    \"fields\": [\"*\"],\r\n    \"query\": \"" + query + "\"\r\n}",
                    Encoding.UTF8,
                    "application/json"
                );
                request.Content = requestContent;
                //var content = new StringContent(JsonConvert.SerializeObject(requestBody), Encoding.UTF8, "application/json");

                //request.Content = content;

                _logger.LogInformation($"Request content: {await requestContent.ReadAsStringAsync()}", projectId);


                var response = await httpClient.SendAsync(request);
                response.EnsureSuccessStatusCode();
                var responseBody = await response.Content.ReadAsStringAsync();

                var testruns = System.Text.Json.JsonSerializer.Deserialize<TestRun>(responseBody, new System.Text.Json.JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                });
                List<int> alltestcaseIds = new List<int>();
                List<TestCasePid> alltestcasePids = new List<TestCasePid>();
                // Return the list of TestRunItem if deserialization was successful, otherwise return an empty list
                if (testruns.items.Count > 0)
                {
                    alltestcaseIds = testruns.items.Select(tr => tr.testCaseId).ToList();
                    // Call FetchTestRunsByIds method with alltestcaseIds as parameter
                    alltestcasePids = await FetchTestRunsByIds(alltestcaseIds);
                }




                // Return JSON data for the client, as before
                return Json(new { testruns, alltestcasePids, testruns.total, testruns.page });

            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, projectId);
                throw new Exception("Simulated from SearchTestRun Method");
            }

        }
        [HttpPost]
        private async Task UploadAttachments(IFormFileCollection files, string defectId)
        {
            var httpClient = _httpClientFactory.CreateClient();

            foreach (var file in files)
            {
                if (file != null)
                {
                    var requestUrl = $"{BaseUrl}/defects/{defectId}/blob-handles";
                    var token = ConfigSettings.Token;

                    using (var fileStream = file.OpenReadStream())
                    {
                        var streamContent = new StreamContent(fileStream);
                        streamContent.Headers.ContentType = new System.Net.Http.Headers.MediaTypeHeaderValue(file.ContentType);

                        var request = new HttpRequestMessage(HttpMethod.Post, requestUrl)
                        {
                            Content = streamContent
                        };

                        // Add necessary headers
                        request.Headers.Add("Authorization", token); // Use "Bearer " if it's a JWT token
                        request.Headers.Add("File-Name", file.FileName);

                        // Send the request
                        var response = await httpClient.SendAsync(request);
                        response.EnsureSuccessStatusCode();
                    }
                }
            }
        }

        [HttpPost]
        [HttpPost]
        public async Task<IActionResult> UploadTestLogAttachments(List<IFormFile> files, string testLogId)
        {
            if (files == null || files.Count == 0)
            {
                return BadRequest("No files uploaded");
            }

            var httpClient = _httpClientFactory.CreateClient();

            foreach (var file in files)
            {
                if (file != null)
                {
                    var requestUrl = $"{BaseUrl}/test-logs/{testLogId}/blob-handles";
                    var token = ConfigSettings.Token;

                    using (var fileStream = file.OpenReadStream())
                    {
                        var streamContent = new StreamContent(fileStream);
                        streamContent.Headers.ContentType = new System.Net.Http.Headers.MediaTypeHeaderValue(file.ContentType);

                        var request = new HttpRequestMessage(HttpMethod.Post, requestUrl)
                        {
                            Content = streamContent
                        };

                        // Add necessary headers
                        request.Headers.Add("Authorization", token); // Use "Bearer " if it's a JWT token
                        request.Headers.Add("File-Name", file.FileName);

                        // Send the request
                        var response = await httpClient.SendAsync(request);
                        response.EnsureSuccessStatusCode();

                        if (!response.IsSuccessStatusCode)
                        {
                            return StatusCode((int)response.StatusCode, $"Failed to upload file: {file.FileName}");
                        }
                    }
                }
            }

            return Ok("Files uploaded successfully");
        }


        [HttpGet]
        private async Task<List<TestLog>> FetchTestLogs(int selectedTestRunId)
        {

            try
            {
                // Create an HttpClient instance
                var httpClient = _httpClientFactory.CreateClient();

                // Create the request message for the API with the provided URL and authorization header
                var request = new HttpRequestMessage(HttpMethod.Get, $"{BaseUrl}/test-runs/{selectedTestRunId}/test-logs/last-run?expand=teststeplog.teststep");
                var token = ConfigSettings.Token;
                // Add the Authorization header with the bearer token 
                request.Headers.Add("Authorization", token);

                // Send the request and check the response
                var response = await httpClient.SendAsync(request);


                // Read the response body as a string
                var responseBody = await response.Content.ReadAsStringAsync();

                // Deserialize the response body into a single TestLog object
                var testLog = System.Text.Json.JsonSerializer.Deserialize<TestLog>(responseBody, new System.Text.Json.JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                });

                // Return a list containing the single TestLog object if deserialization was successful, otherwise return an empty list
                return testLog != null ? new List<TestLog> { testLog } : new List<TestLog>();
            }
            catch (Exception ex)
            {
                // Handle any exceptions that occur during the request or deserialization
                // You can log the exception or take other necessary actions
                _logger.LogError(ex.Message, projectId);

                // Console.WriteLine($"An error occurred: {ex.Message}");
                return new List<TestLog>(); // Return an empty list as a fallback
                throw new Exception("Simulated from FetchTestLogs Method");
            }
        }

        [HttpGet]
        private async Task<List<ExecTestRun>> FetchTestExecution(int selectedTestRunId)
        {
            try
            {
                // Create an instance of HttpClient using the factory
                var httpClient = _httpClientFactory.CreateClient();

                // Create the request message for the API
                var request = new HttpRequestMessage(HttpMethod.Get, $"{BaseUrl}/test-runs/{selectedTestRunId}?expand=testcase.teststep");
                var token = ConfigSettings.Token;
                // Add the Authorization header with the bearer token 
                request.Headers.Add("Authorization", token);

                // Send the request and get the response
                var response = await httpClient.SendAsync(request);

                // Ensure the response is successful (status code 200)
                response.EnsureSuccessStatusCode();

                // Read the response content as a string
                var responseBody = await response.Content.ReadAsStringAsync();

                // Deserialize the response body into an ExecTestRun object
                var testExecutionResponse = System.Text.Json.JsonSerializer.Deserialize<ExecTestRun>(responseBody, new System.Text.Json.JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                });

                // Return the deserialized ExecTestRun
                return testExecutionResponse != null ? new List<ExecTestRun> { testExecutionResponse } : new List<ExecTestRun>();
            }
            catch (Exception ex)
            {
                // Handle other possible exceptions
                _logger.LogError(ex.Message, projectId);

                // Console.WriteLine($"An error occurred: {ex.Message}");
                return new List<ExecTestRun>();
                throw new Exception("Simulated from FetchTestExecution Method");
            }
        }

        [HttpGet]
        private async Task<List<TestRunFieldOption>> FetchStatusDropdown()
        {
            try
            {

                var responseBody = await _testRunFieldsAPI.FetchStatusDropdownValues();

                // Deserialize the response JSON to a list of TestRunFieldOption objects
                var statusOptions = System.Text.Json.JsonSerializer.Deserialize<List<TestRunFieldOption>>(responseBody);

                // Filter fieldValues where is_active is true and reassign it back to the same model
                statusOptions = statusOptions.Where(fv => fv.is_active).ToList();

                // Return the list of allowed values (test run statuses)
                return statusOptions;
            }
            catch (HttpRequestException httpRequestException)
            {
                // Handle specific HTTP request exceptions
                _logger.LogError(httpRequestException.Message, projectId);
                return new List<TestRunFieldOption>();
                throw new Exception("Simulated from FetchStatusDropdown Method");
            }
            catch (System.Text.Json.JsonException jsonException)
            {
                // Handle JSON parsing exceptions
                _logger.LogError(jsonException.Message, projectId);
                // Console.WriteLine($"JSON parsing error: {jsonException.Message}");
                return new List<TestRunFieldOption>();
                throw new Exception("Simulated from FetchStatusDropdown Method");
            }
            catch (Exception ex)
            {
                // Handle other possible exceptions
                _logger.LogError(ex.Message, projectId);

                // Console.WriteLine($"An error occurred: {ex.Message}");
                return new List<TestRunFieldOption>();
                throw new Exception("Simulated from FetchStatusDropdown Method");
            }
        }

        [HttpGet]
        private async Task<List<TestRunDetails>> FetchFromLink(string href)
        {


            try
            {
                var httpClient = _httpClientFactory.CreateClient();
                var request = new HttpRequestMessage(HttpMethod.Get, href);
                var token = ConfigSettings.Token;
                // Add the Authorization header with the bearer token 
                request.Headers.Add("Authorization", token);

                var response = await httpClient.SendAsync(request);

                var responseBody = await response.Content.ReadAsStringAsync();

                var testRunDetails = System.Text.Json.JsonSerializer.Deserialize<TestRunDetails>(responseBody, new System.Text.Json.JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                });

                return testRunDetails != null ? new List<TestRunDetails> { testRunDetails } : new List<TestRunDetails>();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, projectId);

                // Console.WriteLine($"An error occurred: {ex.Message}");
                return new List<TestRunDetails>();
                throw new Exception("Simulated from FetchFromLink Method");
            }
        }

        [HttpGet]
        public async Task<IActionResult> GetDefectDetails(string defectId)
        {
            try
            {
                if (string.IsNullOrEmpty(defectId))
                {
                    return BadRequest("Defect ID cannot be null or empty");
                }

                var client = _httpClientFactory.CreateClient();
                var requestUrl = $"{BaseUrl}/defects/{defectId}";

                var request = new HttpRequestMessage(HttpMethod.Get, requestUrl);
                var token = ConfigSettings.Token;
                // Add the Authorization header with the bearer token 
                request.Headers.Add("Authorization", token);


                var response = await client.SendAsync(request);

                if (response.IsSuccessStatusCode)
                {
                    var defectDetails = await response.Content.ReadAsStringAsync();
                    return Ok(defectDetails);
                }
                else if (response.StatusCode == HttpStatusCode.NotFound)
                {
                    // Defect not found, return null
                    return new JsonResult(null);
                }
                else
                {
                    return StatusCode((int)response.StatusCode, "An error occurred while fetching the defect details.");
                }
            }
            catch (HttpRequestException ex)
            {
                _logger.LogError(ex.Message, projectId);

                //Console.WriteLine($"Request error: {ex.Message}");
                return StatusCode(500, "An error occurred while fetching the defect details.");
                throw new Exception("Simulated from GetDefectDetails Method");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, projectId);

                //Console.WriteLine($"Unexpected error: {ex.Message}");
                return StatusCode(500, "An unexpected error occurred.");
                throw new Exception("Simulated from GetDefectDetails Method");
            }
        }

        [HttpGet]
        public async Task<IActionResult> GetDefectDetailsForLinkedDef(string defectId)
        {
            try
            {
                if (string.IsNullOrEmpty(defectId))
                {
                    return BadRequest("Defect ID cannot be null or empty");
                }

                var client = _httpClientFactory.CreateClient();
                var requestUrl = $"{BaseUrl}/defects/{defectId}";

                var request = new HttpRequestMessage(HttpMethod.Get, requestUrl);
                var token = ConfigSettings.Token;
                // Add the Authorization header with the bearer token 
                request.Headers.Add("Authorization", token);


                var response = await client.SendAsync(request);

                if (response.IsSuccessStatusCode)
                {
                    var defectDetailsJson = await response.Content.ReadAsStringAsync();
                    //// Deserialize JSON response to DefectDetails model
                    var defectDetails = JsonConvert.DeserializeObject<Defects>(defectDetailsJson);
                    return Ok(defectDetails);
                }
                else if (response.StatusCode == HttpStatusCode.NotFound)
                {
                    // Defect not found, return null
                    return new JsonResult(null);
                }
                else
                {
                    return StatusCode((int)response.StatusCode, "An error occurred while fetching the defect details.");
                }
            }
            catch (HttpRequestException ex)
            {
                _logger.LogError(ex.Message, projectId);

                //Console.WriteLine($"Request error: {ex.Message}");
                return StatusCode(500, "An error occurred while fetching the defect details.");
                throw new Exception("Simulated from GetDefectDetailsForLinkedDef Method");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, projectId);

                //Console.WriteLine($"Unexpected error: {ex.Message}");
                return StatusCode(500, "An unexpected error occurred.");
                throw new Exception("Simulated from GetDefectDetailsForLinkedDef Method");
            }
        }
        public async Task<IActionResult> GetTestLogAttachments(int testLogId)
        {
            try
            {
                var client = _httpClientFactory.CreateClient();
                var requestUrl = $"{BaseUrl}/test-logs/{testLogId}/attachments";

                var request = new HttpRequestMessage(HttpMethod.Get, requestUrl);
                var token = ConfigSettings.Token;
                request.Headers.Add("Authorization", token); // Use "Bearer " if it's a JWT token

                var response = await client.SendAsync(request);

                if (response.IsSuccessStatusCode)
                {
                    var testLogAttachments = await response.Content.ReadAsStringAsync();
                    var defectAttachment = JsonConvert.DeserializeObject<List<Attachment>>(testLogAttachments);
                    return Ok(defectAttachment);
                }
                else if (response.StatusCode == HttpStatusCode.NotFound)
                {
                    return new JsonResult(null); // Return null if no attachments are found
                }
                else
                {
                    return StatusCode((int)response.StatusCode, "An error occurred while fetching the test log attachments.");
                }
            }
            catch (HttpRequestException ex)
            { 
                _logger.LogError(ex+ "-- Error occurred while fetching test log attachments for TestLogId: {TestLogId}", testLogId);
                return StatusCode(500, "An error occurred while fetching the test log attachments.");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex+ "-- Unexpected error occurred while fetching test log attachments for TestLogId: {TestLogId}", testLogId);
                return StatusCode(500, "An unexpected error occurred.");
            }
        }

        public async Task<IActionResult> GetDefectAttachments(int defectId)
        {
            try
            {

                var client = _httpClientFactory.CreateClient();
                var requestUrl = $"{BaseUrl}/defects/{defectId}/attachments";

                var request = new HttpRequestMessage(HttpMethod.Get, requestUrl);
                var token = ConfigSettings.Token;
                // Add the Authorization header with the bearer token 
                request.Headers.Add("Authorization", token);


                var response = await client.SendAsync(request);

                if (response.IsSuccessStatusCode)
                {
                    var defectAttachments = await response.Content.ReadAsStringAsync();
                    //// Deserialize JSON response to DefectDetails model
                    //var defectDetails = JsonConvert.DeserializeObject<Defects>(defectDetailsJson);
                    return Ok(defectAttachments);
                }
                else if (response.StatusCode == HttpStatusCode.NotFound)
                {
                    // Defect not found, return null
                    return new JsonResult(null);
                }
                else
                {
                    return StatusCode((int)response.StatusCode, "An error occurred while fetching the defect attachments.");
                }
            }
            catch (HttpRequestException ex)
            {
                _logger.LogError(ex.Message, projectId);

                //Console.WriteLine($"Request error: {ex.Message}");
                return StatusCode(500, "An error occurred while fetching the defect attachments.");
                throw new Exception("Simulated from GetDefectAttachments Method");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, projectId);

                //Console.WriteLine($"Unexpected error: {ex.Message}");
                return StatusCode(500, "An unexpected error occurred.");
                throw new Exception("Simulated from GetDefectAttachments Method");
            }
        }

        public async Task<IActionResult> SearchDefect(string qdata)
        {
            try
            {
                if (string.IsNullOrEmpty(qdata))
                {
                    return BadRequest("Defect ID cannot be null or empty");
                }
                string pid = "";
                string query = "";
                string summary = "";
                if (!string.IsNullOrEmpty(qdata))
                {
                    if (qdata.ToUpper().StartsWith("DF-"))
                    {
                        pid = qdata.ToUpper().Trim();
                        query = $"\"id = '{pid}'\"\n";

                    }
                    else
                    {
                        summary = qdata;
                        query = $"\"Summary ~ '{summary}' \"\n";
                    }
                    var httpClient = _httpClientFactory.CreateClient();

                    // Create a new HTTP GET request to the API endpoint 
                    var request = new HttpRequestMessage(HttpMethod.Post, $"{BaseUrl}/search?pageSize=999");
                    var token = ConfigSettings.Token;
                    // Add the Authorization header with the bearer token 


                    // Add the Authorization header with the bearer token 
                    request.Headers.Add("Authorization", token);

                    //var d =
                    //    "{\n" +
                    //    $"  \"object_type\": \"defects\",\n" +
                    //    "  \"fields\": [\"*\"],\n" +
                    //    $"  \"query\": {query}" +
                    //"}";
                    var content = new StringContent(
                        "{\n" +
                        $"  \"object_type\": \"defects\",\n" +
                        "  \"fields\": [\"*\"],\n" +
                        $"  \"query\": {query}" +
                    "}",
                        Encoding.UTF8,
                        "application/json"
                    );
                    //var content = new StringContent(requestBody);
                    request.Content = content;
                    // Send the request and await the response 
                    var response = await httpClient.SendAsync(request);

                    // Ensure the response was successful 
                    response.EnsureSuccessStatusCode();

                    // Read the response content as a string 
                    if (response.IsSuccessStatusCode)
                    {
                        var defectDetails = await response.Content.ReadAsStringAsync();
                        return Ok(defectDetails);
                    }
                    else if (response.StatusCode == HttpStatusCode.NotFound)
                    {
                        // Defect not found, return null
                        return new JsonResult(null);
                    }
                    else
                    {
                        return StatusCode((int)response.StatusCode, "An error occurred while fetching the defect details.");
                    }

                }
                return new JsonResult(null);
            }
            catch (HttpRequestException ex)
            {
                _logger.LogError(ex.Message, projectId);

                //Console.WriteLine($"Request error: {ex.Message}");
                return StatusCode(500, "An error occurred while fetching the defect details.");
                throw new Exception("Simulated from SearchDefect Method");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, projectId);

                //Console.WriteLine($"Unexpected error: {ex.Message}");
                return StatusCode(500, "An unexpected error occurred.");
                throw new Exception("Simulated from SearchDefect Method");
            }
        }


        //[HttpGet]
        //public async Task<IActionResult> GetRequiredDefectFieldsOptions()
        //{
        //    try
        //    {
        //        var affectedReleaseBuildFieldsDropdownValues = await _defectFieldAPI.FetchAffectedReleaseBuildField();
        //        var severityDropdownValues = await _defectFieldAPI.FetchSeverityField();
        //        var fixedReleaseBuildDropdownValues = await _defectFieldAPI.FetchFixedReleaseBuildField();
        //        var priorityDropdownValues = await _defectFieldAPI.FetchPriorityField();
        //        //var moduleDropdownValues = await _defectFieldAPI.FetchModuleField();
        //        var assignedToDropdownValues = await _defectFieldAPI.FetchAssignedToField();
        //        var statusDropdownValues = await _defectFieldAPI.FetchStatusField();
        //        var typeDropdownValues = await _defectFieldAPI.FetchTypeField();
        //        var targetReleaseBuildDropdownValues = await _defectFieldAPI.FetchTargetReleaseBuildField();
        //        var reasonDropdownValues = await _defectFieldAPI.FetchReasonField();
        //        var categoryDropdownValues = await _defectFieldAPI.FetchCategoryField();
        //        var applicationDropdownValues = await _defectFieldAPI.FetchApplicationField();
        //        var teamDropdownValues = await _defectFieldAPI.FetchTeamField();
        //        var responseBody = new
        //        {
        //            affectedReleaseBuildFields = affectedReleaseBuildFieldsDropdownValues,
        //            severityFields = severityDropdownValues,
        //            fixedReleaseBuildFields = fixedReleaseBuildDropdownValues,
        //            priorityFields = priorityDropdownValues,
        //            assignedToFields = assignedToDropdownValues,
        //            statusFields = statusDropdownValues,
        //            typeFields = typeDropdownValues,
        //            targetReleaseBuildFields = targetReleaseBuildDropdownValues,
        //            reasonFields = reasonDropdownValues,
        //            categoryFields = categoryDropdownValues,
        //            applicationFields = applicationDropdownValues,
        //            teamFields = teamDropdownValues
        //        };
        //        return Json(responseBody);
        //    }
        //    catch (Exception ex)
        //    {
        //        _logger.LogError(ex.Message, projectId);
        //        return StatusCode(500, "Failed to fetch required defect field options.");
        //    }
        //}

        [HttpGet]
        public async Task<IActionResult> GetAffectedReleaseOptions()
        {
            try
            {

                var affectedReleaseBuildFieldsDropdownValues = await _defectFieldAPI.FetchAffectedReleaseBuildField();
                return Ok(affectedReleaseBuildFieldsDropdownValues);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, projectId);
                return StatusCode(500, "Failed to fetch Affected Release options.");
            }
        }

        [HttpGet]
        public async Task<IActionResult> GetSeverityOptions()
        {
            try
            {

                var severityDropdownValues = await _defectFieldAPI.FetchSeverityField();
                return Ok(severityDropdownValues);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, projectId);
                return StatusCode(500, "Failed to fetch severity options.");
            }
        }

        [HttpGet]
        public async Task<IActionResult> GetFixedReleaseOptions()
        {
            try
            {

                var fixedReleaseBuildDropdownValues = await _defectFieldAPI.FetchFixedReleaseBuildField();
                return Ok(fixedReleaseBuildDropdownValues);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, projectId);
                return StatusCode(500, "Failed to fetch fixed Release options.");
            }
        }

        [HttpGet]
        public async Task<IActionResult> GetPriorityOptions()
        {
            try
            {

                var priorityDropdownValues = await _defectFieldAPI.FetchPriorityField();
                return Ok(priorityDropdownValues);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, projectId);
                return StatusCode(500, "Failed to fetch priority options.");
            }
        }
        [HttpGet]
        public async Task<IActionResult> GetAssignToOptions()
        {
            try
            {

                var assignedToDropdownValues = await _defectFieldAPI.FetchAssignedToField();
                return Ok(assignedToDropdownValues);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, projectId);
                return StatusCode(500, "Failed to fetch Assign To options.");
            }
        }
        [HttpGet]
        public async Task<IActionResult> GetStatusOptions()
        {
            try
            {

                var statusDropdownValues = await _defectFieldAPI.FetchStatusField();
                return Ok(statusDropdownValues);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, projectId);
                return StatusCode(500, "Failed to fetch status options.");
            }
        }

        [HttpGet]
        public async Task<IActionResult> GetTypeOptions()
        {
            try
            {

                var typeDropdownValues = await _defectFieldAPI.FetchTypeField();
                return Ok(typeDropdownValues);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, projectId);
                return StatusCode(500, "Failed to fetch type options.");
            }
        }

        [HttpGet]
        public async Task<IActionResult> GetTargetReleaseBuildOptions()
        {
            try
            {

                var targetReleaseBuildDropdownValues = await _defectFieldAPI.FetchTargetReleaseBuildField();
                return Ok(targetReleaseBuildDropdownValues);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, projectId);
                return StatusCode(500, "Failed to fetch target release build options.");
            }
        }

        [HttpGet]
        public async Task<IActionResult> GetReasonOptions()
        {
            try
            {

                var reasonDropdownValues = await _defectFieldAPI.FetchReasonField();
                return Ok(reasonDropdownValues);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, projectId);
                return StatusCode(500, "Failed to fetch reason options.");
            }
        }

        [HttpGet]
        public async Task<IActionResult> GetCategoryOptions()
        {
            try
            {

                var categoryDropdownValues = await _defectFieldAPI.FetchCategoryField();
                return Ok(categoryDropdownValues);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, projectId);
                return StatusCode(500, "Failed to fetch category options.");
            }
        }

        [HttpGet]
        public async Task<IActionResult> GetTeamOptions()
        {
            try
            {

                var teamDropdownValues = await _defectFieldAPI.FetchTeamField();
                return Ok(teamDropdownValues);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, projectId);
                return StatusCode(500, "Failed to fetch team options.");
            }
        }

        [HttpGet]
        public async Task<IActionResult> GetApplicationOptions()
        {
            try
            {

                var applicationDropdownValues = await _defectFieldAPI.FetchApplicationField();
                return Ok(applicationDropdownValues);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, projectId);
                return StatusCode(500, "Failed to fetch application options.");
            }
        }

        [HttpGet]
        public async Task<IActionResult> GetDropDownOptionsAsync(string fieldType)
        {
            try
            {
                //// Fetch application dropdown values
                //var applicationDropdownValues = await _defectFieldAPI.FetchApplicationField();
                string dropdownValues = fieldType switch
                {
                    "FixedReleaseBuildDropdown" => await _defectFieldAPI.FetchFixedReleaseBuildField(),
                    "AssignedToDropdown" => await _defectFieldAPI.FetchAssignedToField(),
                    "TargetReleaseBuildDropdown" => await _defectFieldAPI.FetchTargetReleaseBuildField(),
                    "applicationDropdownValues" => await _defectFieldAPI.FetchApplicationField(),
                    _ => null
                };

                if (dropdownValues != null)
                {
                    // Deserialize the dropdown values
                    var deserializedValues = System.Text.Json.JsonSerializer.Deserialize<List<AllowedValue>>(dropdownValues);

                    // Filter active options
                    var activeOptions = deserializedValues
                        .Where(x => x.is_active)
                        .Select(x => new
                        {
                            x.value,
                            x.label
                        })
                        .ToList();

                    return Json(activeOptions);
                }

                return Json(new List<object>()); // Return an empty list if no values found
            }
            catch (Exception ex)
            {
                return StatusCode(500, "Internal server error while fetching application options.");
            }
        }

        [HttpGet]
        public async Task<IActionResult> defectCreateAsync(string? testLogId, string selectedTestRunPid, string selectedTestCasePid, int projectId, string projectLabel, 
        string? defectPid, int? defectId, bool viewMode = false)

        {
            var model = new DefectViewModel();
            //var defectFieldsAllowedValues = new DefectAllowedValues();
            //var decodedCache = Encoding.UTF8.GetString(Convert.FromBase64String(cache));
            //var cacheObj = JsonConvert.DeserializeObject<Dictionary<string, object>>(decodedCache);
            //var cacheString = HttpContext.Session.GetString("cacheData");

            try

            {
                if (!string.IsNullOrEmpty(defectPid))
                {
                    ViewBag.IsViewOnly = viewMode;
                    var defectDeatils = await GetDefectDetailsForLinkedDef(defectPid);
                    if (defectDeatils is OkObjectResult okResult && okResult.Value is not null)
                    {
                        ViewBag.DefectDetails = okResult.Value;
                    }
                    //get attachment details
                    if (defectId.HasValue)
                    {
                        var attachmentActionResult = await GetDefectAttachments(defectId.Value);
                        if (attachmentActionResult is OkObjectResult acttachmentOkResult && acttachmentOkResult.Value is not null)
                        {
                            var defectAttachmentsJson = acttachmentOkResult.Value as string;

                            if (defectAttachmentsJson != null)
                            {
                                var defectAttachment = JsonConvert.DeserializeObject<List<Attachment>>(defectAttachmentsJson);
                                model.Attachments = defectAttachment;
                            }
                        }
                    }


                }

                var summaryId = DefectIds.SummaryId;
                var descriptionId = DefectIds.DescriptionId;
                var affectedReleaseBuildFieldId = DefectIds.AffectedReleaseBuildId;
                var severityId = DefectIds.SeverityId;
                var fixedReleaseBuildId = DefectIds.FixedReleaseBuildId;
                var priorityId = DefectIds.PriorityId;
                var moduleId = DefectIds.ModuleId;
                var assignedToId = DefectIds.AssignedToId;
                var statusId = DefectIds.StatusId;
                var typeId = DefectIds.TypeId;
                var targetReleaseBuildId = DefectIds.TargetReleaseBuildId;
                var reasonId = DefectIds.ReasonId;
                var categoryId = DefectIds.CategoryId;
                var applicationId = DefectIds.ApplicationId;
                var createdById = DefectIds.CreatedById;
                var teamId = DefectIds.TeamId;


                ViewBag.Fields = new
                {
                    SummaryId = summaryId,
                    DescriptionId = descriptionId,
                    AffectedReleaseBuildFieldId = affectedReleaseBuildFieldId,
                    SeverityId = severityId,
                    FixedReleaseBuildId = fixedReleaseBuildId,
                    PriorityId = priorityId,
                    ModuleId = moduleId,
                    AssignedToId = assignedToId,
                    StatusId = statusId,
                    TypeId = typeId,
                    TargetReleaseBuildId = targetReleaseBuildId,
                    ReasonId = reasonId,
                    CategoryId = categoryId,
                    ApplicationId = applicationId,
                    CreatedById = createdById,
                    TeamId = teamId,
                    SelectedTestRunPid = selectedTestRunPid,
                    SelectedTestCasePid = selectedTestCasePid

                };

                //var affectedReleaseBuildFieldsDropdownValues = await _defectFieldAPI.FetchAffectedReleaseBuildField();
                //var severityDropdownValues = await _defectFieldAPI.FetchSeverityField();
               // var fixedReleaseBuildDropdownValues = await _defectFieldAPI.FetchFixedReleaseBuildField();
                //var priorityDropdownValues = await _defectFieldAPI.FetchPriorityField();
                //var moduleDropdownValues = await _defectFieldAPI.FetchModuleField();
               // var assignedToDropdownValues = await _defectFieldAPI.FetchAssignedToField();
                //var statusDropdownValues = await _defectFieldAPI.FetchStatusField();
                //var typeDropdownValues = await _defectFieldAPI.FetchTypeField();
               // var targetReleaseBuildDropdownValues = await _defectFieldAPI.FetchTargetReleaseBuildField();
                //var reasonDropdownValues = await _defectFieldAPI.FetchReasonField();
                //var categoryDropdownValues = await _defectFieldAPI.FetchCategoryField();
               // var applicationDropdownValues = await _defectFieldAPI.FetchApplicationField();
                //var teamDropdownValues = await _defectFieldAPI.FetchTeamField();


                if (string.IsNullOrEmpty(defectPid))
                {
                    //PrefilledFields affectedRelease = null;
                    PrefilledFields matchedModule = null;
                    matchedModule = new PrefilledFields
                    {
                        value = projectId,
                        label = projectLabel
                    };

                    if (matchedModule != null)
                        
                    {
                        ViewBag.MatchedModule = matchedModule;

                    }
                }

                //model.DefectFieldsAllowedValues = defectFieldsAllowedValues;


                var httpClient = _httpClientFactory.CreateClient();

                var request = new HttpRequestMessage(HttpMethod.Get, $"{BaseUrl}/settings/defects/fields");

                var token = ConfigSettings.Token;
                // Add the Authorization header with the bearer token 
                request.Headers.Add("Authorization", token);



                var response = await httpClient.SendAsync(request);



                response.EnsureSuccessStatusCode();

                var responseBody = await response.Content.ReadAsStringAsync();



                var defectFields = System.Text.Json.JsonSerializer.Deserialize<List<DefectFieldsValues>>(responseBody);
                //model.Fields = defectFields;
                //var defectFields2 = System.Text.Json.JsonSerializer.Deserialize<List<DefectAllowedValues>>(responseBody);

                
                ViewBag.testLogId = testLogId;
                ViewBag.DefectFields = defectFields;



            }

            catch (HttpRequestException ex)

            {
                _logger.LogError(ex.Message, projectId);

                throw new Exception("Simulated from defectCreateAsync Method");

                // Console.WriteLine(httpRequestException.Message);

            }

            //return View(model);
            return PartialView("_defectCreate",model);
        }

        [HttpGet]
        public async Task<IActionResult> DownloadAttachment(int defectId, int attachmentId, string fileName)
        {
            try
            {
                var httpClient = _httpClientFactory.CreateClient();
                var request = new HttpRequestMessage(HttpMethod.Get, $"{BaseUrl}/defects/{defectId}/attachments/{attachmentId}");
                var token = ConfigSettings.Token;
                // Add the Authorization header with the bearer token 
                request.Headers.Add("Authorization", token);
                var response = await httpClient.SendAsync(request);
                //var fileName = response.Headers;
                response.EnsureSuccessStatusCode();
                //var contentDisposition = response.Content.Headers.ContentDisposition;
                //var fileName = response.Headers;//.ContentDisposition.FileName.Trim('"') ?? "downloadedFile"; // Fallback if filename cannot be determined
                var content = await response.Content.ReadAsByteArrayAsync();
                // Return the file as an attachment
                return File(content, response.Content.Headers.ContentType.ToString(), fileName);

                //var responseBody = await response.Content.ReadAsStringAsync();
                //return responseBody;
            }
            catch (Exception ex)
            {
                // Handle any other unforeseen exceptions
                _logger.LogError(ex.Message, projectId);
                throw new Exception("Simulated from DownloadAttachment Method");
                return NotFound("File not found.");
                //return "";
            }
        }

        #endregion
        [HttpGet]
        public async Task<IActionResult> DownloadTestogAttachment(int testogId, int attachmentId, string fileName)
        {
            try
            {
                var httpClient = _httpClientFactory.CreateClient();
                var request = new HttpRequestMessage(HttpMethod.Get, $"{BaseUrl}/test-logs/{testogId}/attachments/{attachmentId}");
                var token = ConfigSettings.Token;
                // Add the Authorization header with the bearer token 
                request.Headers.Add("Authorization", token);
                var response = await httpClient.SendAsync(request);
                //var fileName = response.Headers;
                response.EnsureSuccessStatusCode();
                //var contentDisposition = response.Content.Headers.ContentDisposition;
                //var fileName = response.Headers;//.ContentDisposition.FileName.Trim('"') ?? "downloadedFile"; // Fallback if filename cannot be determined
                var content = await response.Content.ReadAsByteArrayAsync();
                // Return the file as an attachment
                return File(content, response.Content.Headers.ContentType.ToString(), fileName);

                //var responseBody = await response.Content.ReadAsStringAsync();
                //return responseBody;
            }
            catch (Exception ex)
            {
                // Handle any other unforeseen exceptions
                _logger.LogError(ex.Message, projectId);
                throw new Exception("Simulated from DownloadAttachment Method");
                return NotFound("File not found.");
                //return "";
            }
        }
        #region POST API Call
        [HttpPost]
        public async Task<string> CreateTestLog(int selectedTestRunId, int testCaseId, int testCaseVersionId, int selectedstatusId, string selectedstatusName, string tableData, string attachments)
        {
            _logger.LogInformation("Inside CreateTestLog", projectId);
            _logger.LogInformation($"selectedTestRunId: {selectedTestRunId}", projectId);
            _logger.LogInformation($"testCaseId: {testCaseId}", projectId);
            _logger.LogInformation($"testCaseVersionId: {testCaseVersionId}", projectId);
            _logger.LogInformation($"selectedstatusId: {selectedstatusId}", projectId);
            _logger.LogInformation($"selectedstatusName: {selectedstatusName}", projectId);
            _logger.LogInformation($"tableData: {tableData}", projectId);
            try
            {
                var createdByFieldValue = @ViewData["DisplayName"];
                // Deserialize the tableData string into a JArray
                JArray testStepLogs = JArray.Parse(tableData);  //Updates Needed : Check for Null Values to be done

                //Convert exeStartDate and exeEndDate to ISO 8601 format
                string isoStartDate = ConvertCurrentTimeToISO();
                string isoEndDate = ConvertCurrentTimeToISO();

                _logger.LogInformation($"isoStartDate: {isoStartDate}", projectId);
                _logger.LogInformation($"isoEndDate: {isoEndDate}", projectId);

                // Build the content dynamically
                var contentBuilder = new StringBuilder();
                contentBuilder.Append("{");
                contentBuilder.Append("\"id\":\"" + testCaseId + "\",");
                contentBuilder.Append("\"test_case_version_id\":\"" + testCaseVersionId + "\",");
                contentBuilder.Append("\"exe_start_date\":\"" + isoStartDate + "\",");
                contentBuilder.Append("\"exe_end_date\":\"" + isoEndDate + "\",");
                contentBuilder.Append("\"status\":{");
                contentBuilder.Append("\"id\":\"" + selectedstatusId + "\",");
                contentBuilder.Append("\"name\":\"" + selectedstatusName + "\"");
                contentBuilder.Append("},");

                // Add attachments field before status
                // ? Deserialize and Add Attachments
                if (!string.IsNullOrEmpty(attachments))
                {
                    JArray attachmentArray = JArray.Parse(attachments);
                    if (attachmentArray.Count > 0)
                    {
                        contentBuilder.Append("\"attachments\":[");

                        foreach (JObject attachment in attachmentArray)
                        {
                            contentBuilder.Append("{");
                            contentBuilder.Append("\"name\":\"" + attachment["name"] + "\",");
                            contentBuilder.Append("\"content_type\":\"" + GetContentType(attachment["name"].ToString()) + "\",");
                            contentBuilder.Append("\"data\":\"" + attachment["data"] + "\"");
                            contentBuilder.Append("},");
                        }

                        contentBuilder.Remove(contentBuilder.Length - 1, 1); // Remove trailing comma
                        contentBuilder.Append("],");
                    }
                }

                // Add properties field
                contentBuilder.Append("\"properties\":[");
                contentBuilder.Append("{");
                contentBuilder.Append("\"field_id\":\"" + CreatedByID + "\",");
                contentBuilder.Append("\"field_value\":\"" + createdByFieldValue + "\"");
                contentBuilder.Append("}");
                contentBuilder.Append("]");

                // Iterate through jsonArray and testStepLogs simultaneously
                if (testStepLogs.Count > 0)
                {
                    contentBuilder.Append(",");
                    contentBuilder.Append("\"test_step_logs\":[");
                    for (int i = 0; i < testStepLogs.Count; i++)
                    {
                        JObject obj = (JObject)testStepLogs[i];
                        contentBuilder.Append("{");
                        contentBuilder.Append("\"test_step_id\":\"" + obj["testStepId"] + "\",");
                        contentBuilder.Append("\"test_step_log_id\":\"" + obj["testStepLogId"] + "\",");
                        contentBuilder.Append("\"status\":{");
                        contentBuilder.Append("\"id\":\"" + obj["statusId"] + "\",");
                        contentBuilder.Append("\"name\":\"" + obj["statusName"] + "\"");
                        contentBuilder.Append("},");
                        contentBuilder.Append("\"actual_result\":\"" + obj["actualResult"] + "\",");
                        contentBuilder.Append("\"called_test_case_id\":\"" + obj["calledTestCaseId"] + "\",");
                        contentBuilder.Append("\"parent_test_step_id\":\"" + obj["parentId"] + "\"");
                        contentBuilder.Append("},");
                    }

                    if (testStepLogs.Count > 0)
                        contentBuilder.Remove(contentBuilder.Length - 1, 1); // Remove the trailing comma
                    contentBuilder.Append("]");

                }

                contentBuilder.Append("}");

                using (var client = new HttpClient())
                {
                    var request = new HttpRequestMessage(HttpMethod.Post, $"{BaseUrl}/test-runs/{selectedTestRunId}/test-logs");
                    var token = ConfigSettings.Token;
                    // Add the Authorization header with the bearer token 
                    request.Headers.Add("Authorization", token);

                    var content = new StringContent(contentBuilder.ToString(), Encoding.UTF8, "application/json");
                    request.Content = content;

                    var testReq = await request.Content.ReadAsStringAsync();
                    _logger.LogInformation($"Payload: {testReq}", projectId);

                    var response = await client.SendAsync(request);
                    var res = response.EnsureSuccessStatusCode();
                    _logger.LogInformation($"Resonse: {res}", projectId);

                    response.EnsureSuccessStatusCode();
                    var responseContent = await response.Content.ReadAsStringAsync();

                    return responseContent;
                }

            }
            catch (Exception ex)
            {
                // Handle any other unforeseen exceptions
                _logger.LogError(ex.Message, projectId);
                throw new Exception("Simulated from CreateTestLog Method");

            }
        }

        private string GetContentType(string fileName)
        {
            var extension = Path.GetExtension(fileName).ToLower();

            return extension switch
            {
                ".png" => "image/png",
                ".jpg" or ".jpeg" => "image/jpeg",
                ".gif" => "image/gif",
                ".pdf" => "application/pdf",
                ".doc" => "application/msword",
                ".docx" => "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                ".xls" => "application/vnd.ms-excel",
                ".xlsx" => "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                ".mp4" => "video/mp4",
                _ => "application/octet-stream"
            };
        }

        [HttpGet]
        public async Task<IActionResult> GetTestRunByPid(string pid, int? page)
        {


            try
            {
                if (string.IsNullOrEmpty(pid))
                {
                    return BadRequest("PID cannot be null or empty.");
                }

                //var testRuns = await FetchTestRunByPid(pid, page ?? 1);
                var testRunByPid = await FetchTestRunByPid(pid, page ?? 1);
                if (testRunByPid?.items == null || !testRunByPid.items.Any())
                {
                    //return NotFound("No test runs found for the given PID.");
                    return Json(new { });
                }

                var allTestCaseIds = testRunByPid.items.Select(tr => tr.testCaseId).ToList();
                var allTestCasePids = await FetchTestRunsByIds(allTestCaseIds);

                var suiteLinks = testRunByPid.items.SelectMany(tr => tr.links)
                                             .Where(link => link.rel == "test-suite")
                                             .ToList();

                var cycleLinks = testRunByPid.items.SelectMany(tr => tr.links)
                                             .Where(link => link.rel == "test-cycle")
                                             .ToList();

                var suitehref = suiteLinks.Select(link => FetchFromLink(link.href));
                var cyclehref = cycleLinks.Select(link => FetchFromLink(link.href));

                var suiteDetails = (await Task.WhenAll(suitehref)).SelectMany(x => x).ToList();
                var cycleDetails = (await Task.WhenAll(cyclehref)).SelectMany(x => x).ToList();

                return Json(new
                {
                    testRunByPid,
                    allTestCasePids,
                    suiteDetails,
                    cycleDetails
                });
            }
            catch (Exception ex)
            {
                // Handle any other unforeseen exceptions
                _logger.LogError(ex.Message, projectId);
                return StatusCode(500, "An error occurred while processing your request.");
                throw new Exception("Simulated from GetTestRunByPid Method");
            }
        }

        [HttpGet]
        public async Task<int> SearchTestCases(string query, int? page)
        {
            int pageSize = 10;
            if (string.IsNullOrEmpty(query))
            {
                return -1; // Return -1 for bad request
            }

            try
            {
                using (var client = new HttpClient())
                {
                    var request = new HttpRequestMessage(HttpMethod.Get, $"{BaseUrl}/test-cases/{query}");
                    var token = ConfigSettings.Token;
                    request.Headers.Add("Authorization", token);

                    var response = await client.SendAsync(request);

                    if (response.StatusCode == System.Net.HttpStatusCode.NotFound)
                    {
                        return 0; // Return 0 if the test case is not found
                    }

                    response.EnsureSuccessStatusCode();

                    var content = await response.Content.ReadAsStringAsync();
                    var result = Newtonsoft.Json.JsonConvert.DeserializeObject<TCItem>(content);

                    return result.id; // Return the ID of the test case
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, projectId);
                return -2; // Return -2 for general errors
                throw new Exception("Simulated from SearchTestCases Method");
            }
        }


        [HttpPost]
        public async Task<TestRun> FetchTestRunByPid(string pid, int? page)
        {
            try
            {
                int pageSize = 10;
                int testCaseId = -1;
                string query;

                // Updated code to handle potential null reference for 'releaseId'
                var targetReleaseQueries = releaseId?.Select(id => $"'Target Release' = -{id}").ToList() ?? new List<string>();
                string targetReleaseQuery = string.Join(" OR ", targetReleaseQueries);

                // Check if pid starts with "TC-"
                if (pid.StartsWith("TC-", StringComparison.OrdinalIgnoreCase))
                {
                    testCaseId = await SearchTestCases(pid, page ?? 1);
                    // Check if the test case was found
                    if (testCaseId <= 0) // Adjust according to your logic
                    {
                        _logger.LogError($"No test case found for PID: {pid}", projectId);
                        return new TestRun(); // Return early if no test case found
                    }

                    // Create query for test case with additional Target Release condition
                    query = $"'Test Case Id' = '{testCaseId}' AND {targetReleaseQuery}";
                }
                // Check if pid starts with "TR-"
                else if (pid.StartsWith("TR-", StringComparison.OrdinalIgnoreCase))
                {
                    // Create query for test run with additional Target Release condition
                    query = $"id = '{pid}' AND {targetReleaseQuery}";
                }
                else
                {
                    _logger.LogError($"Unsupported PID format: {pid}", projectId);
                    return new TestRun(); // Return early for unsupported formats
                }

                var httpClient = _httpClientFactory.CreateClient();
                var request = new HttpRequestMessage(HttpMethod.Post, $"{BaseUrl}/search?pageSize={pageSize}&page={page}");
                var token = ConfigSettings.Token;
                request.Headers.Add("Authorization", token);

                // Create content with the appropriate query
                var content = new StringContent(
                    "{\n" +
                    $"  \"object_type\": \"test-runs\",\n" +
                    "  \"fields\": [\"*\"],\n" +
                    $"  \"query\": \"{query}\"\n" +
                    "}",
                    Encoding.UTF8,
                    "application/json"
                );
                request.Content = content;

                // Print the content before sending the request
                string contentString = await content.ReadAsStringAsync();
                _logger.LogInformation($"Request content: {contentString}", projectId);
                var response = await httpClient.SendAsync(request);
                response.EnsureSuccessStatusCode();
                var responseBody = await response.Content.ReadAsStringAsync();

                // Deserialize the response body into a TestRun object
                var testRun = System.Text.Json.JsonSerializer.Deserialize<TestRun>(responseBody, new System.Text.Json.JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                });

                // Return the list of TestRunItem objects if deserialization was successful, otherwise return an empty list
                return testRun;
            }
            catch (Exception ex)
            {
                // Handle any other unforeseen exceptions
                _logger.LogError(ex.Message, projectId);
                return new TestRun();
                throw new Exception("Simulated from FetchTestRunByPid Method");
            }
        }


        [HttpPost]
        public async Task<List<TestCasePid>> FetchTestRunsByIds(List<int> testcaseIds)
        {
            try
            {// Check if testcaseIds list is empty
                if (testcaseIds == null || testcaseIds.Count == 0)
                {
                    return new List<TestCasePid>(); // Return an empty list if no IDs are provided
                }

                var httpClient = _httpClientFactory.CreateClient();

                // Construct the query string dynamically
                var query = string.Join(" OR ", testcaseIds.Select(id => $"'id' = {id}"));

                // Prepare the request content
                var requestBody = $@"
                {{
                    ""object_type"": ""test-cases"",
                    ""fields"": [""id"", ""pid"",""version"", ""properties""],
                    ""query"": ""{query}""
                }}";

                var request = new HttpRequestMessage(HttpMethod.Post, $"{BaseUrl}/search");
                var token = ConfigSettings.Token;
                // Add the Authorization header with the bearer token 
                request.Headers.Add("Authorization", token);

                var content = new StringContent(requestBody, Encoding.UTF8, "application/json");
                request.Content = content;

                var response = await httpClient.SendAsync(request);
                response.EnsureSuccessStatusCode();

                var responseContent = await response.Content.ReadAsStringAsync();

                // Deserialize the response content to a list of TestCase objects
                var jsonResponse = JsonDocument.Parse(responseContent);
                var items = jsonResponse.RootElement.GetProperty("items").GetRawText();
                var alltestcasePids = System.Text.Json.JsonSerializer.Deserialize<List<TestCasePid>>(items);

                return alltestcasePids;
            }
            catch (Exception ex)
            {
                // Handle any other unforeseen exceptions
                _logger.LogError(ex.Message, projectId);

                return new List<TestCasePid>();
                throw new Exception("Simulated from FetchTestRunsByIds Method");
            }
        }

        public static string GetBoundary(Microsoft.Net.Http.Headers.MediaTypeHeaderValue contentType)
        {
            var boundary = HeaderUtilities.RemoveQuotes(contentType.Boundary).Value;

            if (string.IsNullOrWhiteSpace(boundary))
            {
                throw new InvalidDataException("Missing content-type boundary.");
            }
            return boundary;
        }

        [HttpPost]
        [RequestSizeLimit(30 * 1024 * 1024)]
        public async Task<string> defectCreateSaveAsync(IFormCollection formCollection)
        {

            try

            {
                int testLogId = Convert.ToInt32(formCollection["testLogId"]);
                var files = formCollection.Files;
                var attachments = new List<object>();
                object dataObject;
                if (files.Count > 0)
                {
                    foreach (var file in files)
                    {
                        if (file != null)
                        {
                            string base64String = null;
                            using (var memoryStream = new MemoryStream())
                            {
                                await file.CopyToAsync(memoryStream);
                                var fileBytes = memoryStream.ToArray();

                                // Convert to Base64 string
                                base64String = Convert.ToBase64String(fileBytes);
                            }
                            attachments.Add(new
                            {
                                name = file.FileName,
                                content_type = file.ContentType,
                                data = base64String
                            });
                            //    attachments = new System.Object[]
                            //    {
                            //new
                            //{
                            //    name = file.FileName,
                            //    content_type = file.ContentType,
                            //    data = base64String
                            //}
                            //    };
                        }
                    }
                }
                //object finalDataObject;
                //        if (file != null)
                //{
                //    using (var memoryStream = new MemoryStream())
                //    {
                //        await file.CopyToAsync(memoryStream);
                //        var fileBytes = memoryStream.ToArray();

                //        // Convert to Base64 string
                //        base64String = Convert.ToBase64String(fileBytes);
                //    }
                //    attachments = new System.Object[]
                //    {
                //        new
                //        {
                //            name = file.FileName,
                //            content_type = file.ContentType,
                //            data = base64String
                //        }
                //    };
                //}

                var properties = new List<object>

                            {

                new

                {

                    field_id = int.Parse(formCollection["Summary_field_id"]),

                    field_name = formCollection["Summary_field_name"].ToString(),

                    field_value = formCollection["Summary_field_value"].ToString()

                },

                new

                {

                    field_id = int.Parse(formCollection["Description_field_id"]),

                    field_name = formCollection["Description_field_name"].ToString(),

                    field_value = formCollection["Description_field_value"].ToString()

                },

                new

                {

                    field_id = int.Parse(formCollection["Category_id"]),

                    field_name = formCollection["Category_name"].ToString(),

                    field_value = formCollection["Category_value"].ToString(),

                    field_value_name = formCollection["Category_value_name"].ToString()

                },

                new

                {

                    field_id = int.Parse(formCollection["Status_id"]),

                    field_name = formCollection["Status_name"].ToString(),

                    field_value = formCollection["Status_value"].ToString(),

                    field_value_name = formCollection["Status_value_name"].ToString()

                },

                new

                {

                    field_id = int.Parse(formCollection["Severity_id"]),

                    field_name = formCollection["Severity_name"].ToString(),

                    field_value = formCollection["Severity_value"].ToString(),

                    field_value_name = formCollection["Severity_value_name"].ToString()

                },

                new

                {

                    field_id = int.Parse(formCollection["Priority_id"]),

                    field_name = formCollection["Priority_name"].ToString(),

                    field_value = formCollection["Priority_value"].ToString(),

                    field_value_name = formCollection["Priority_value_name"].ToString()

                },

                new

                {

                    field_id = int.Parse(formCollection["Affected_id"]),

                    field_name = formCollection["Affected_name"].ToString(),

                    field_value = formCollection["Affected_value"].ToString(),

                    field_value_name = formCollection["Affected_value_name"].ToString()

                },

                new

                {

                    field_id = int.Parse(formCollection["Module_id"]),

                    field_name = formCollection["Module_name"].ToString(),

                    field_value = formCollection["Module_value"].ToString(),

                    field_value_name = formCollection["Module_value_name"].ToString()

                },

                new

                {

                    field_id = int.Parse(formCollection["Reason_id"]),

                    field_name = formCollection["Reason_name"].ToString(),

                    field_value = formCollection["Reason_value"].ToString(),

                    field_value_name = formCollection["Reason_value_name"].ToString()

                },

                new

                {

                    field_id = int.Parse(formCollection["Type_id"]),

                    field_name = formCollection["Type_name"].ToString(),

                    field_value = formCollection["Type_value"].ToString(),

                    field_value_name = formCollection["Type_value_name"].ToString()

                },

                new

                {

                    field_id = int.Parse(formCollection["Team_id"]),

                    field_name = formCollection["Team_name"].ToString(),

                    field_value = formCollection["Team_value"].ToString(),

                    field_value_name = formCollection["Team_value_name"].ToString()

                },
                new
                {

                    field_id = int.Parse(formCollection["CreatedById_field_id"]),

                    field_name = formCollection["CreatedById_field_name"].ToString(),

                    field_value = formCollection["CreatedById_field_value"].ToString(),

                   //field_value_name= formCollection["Category_value_name"].ToString()

                }
            };
                if (!string.IsNullOrEmpty(formCollection["FixedRelBuild_value"]) && !string.IsNullOrEmpty(formCollection["FixedRelBuild_value_name"]))
                {
                    properties.Add(new

                    {

                        field_id = int.Parse(formCollection["FixedRelBuild_id"]),

                        field_name = formCollection["FixedRelBuild_name"].ToString(),

                        field_value = formCollection["FixedRelBuild_value"].ToString(),

                        field_value_name = formCollection["FixedRelBuild_value_name"].ToString()

                    });
                }

                if (!string.IsNullOrEmpty(formCollection["TargetReleaseBuild_value"]) && !string.IsNullOrEmpty(formCollection["TargetReleaseBuild_value_name"]))
                {
                    properties.Add(new

                    {

                        field_id = int.Parse(formCollection["TargetReleaseBuild_id"]),

                        field_name = formCollection["TargetReleaseBuild_name"].ToString(),

                        field_value = formCollection["TargetReleaseBuild_value"].ToString(),

                        field_value_name = formCollection["TargetReleaseBuild_value_name"].ToString()

                    });
                }

                if (!string.IsNullOrEmpty(formCollection["Application_value"]) && !string.IsNullOrEmpty(formCollection["Application_value_name"]))
                {
                    properties.Add(new

                    {

                        field_id = int.Parse(formCollection["Application_id"]),

                        field_name = formCollection["Application_name"].ToString(),

                        field_value = formCollection["Application_value"].ToString(),

                        field_value_name = formCollection["Application_value_name"].ToString()

                    });
                }

                if (!string.IsNullOrEmpty(formCollection["AssignedTo_value"]) && !string.IsNullOrEmpty(formCollection["AssignedTo_value_name"]))
                {
                    properties.Add(new

                    {

                        field_id = int.Parse(formCollection["AssignedTo_id"]),

                        field_name = formCollection["AssignedTo_name"].ToString(),

                        field_value = formCollection["AssignedTo_value"].ToString(),

                        field_value_name = formCollection["AssignedTo_value_name"].ToString()

                    });
                }

                if (attachments == null)
                {
                    dataObject = new
                    {
                        properties = properties.ToArray() // Convert the list to an array
                    };
                    //finalDataObject = new
                    //{
                    //    properties = dataObject.properties
                    //};
                }
                else
                {
                    dataObject = new
                    {
                        properties = properties.ToArray(), // Convert the list to an array
                        attachments = attachments.ToArray(),
                    };
                    //finalDataObject = dataObject;
                }


                var requestBody = System.Text.Json.JsonSerializer.Serialize(dataObject);

                //var requestBody = System.Text.Json.JsonSerializer.Serialize(dataObject);



                var httpClient = _httpClientFactory.CreateClient();

                var request = new HttpRequestMessage(HttpMethod.Post, $"{BaseUrl}/defects");

                var token = ConfigSettings.Token;
                // Add the Authorization header with the bearer token 
                request.Headers.Add("Authorization", token);

                request.Content = new StringContent(requestBody, Encoding.UTF8, "application/json");

                var response = await httpClient.SendAsync(request);



                response.EnsureSuccessStatusCode();

                if (response.StatusCode.ToString() == "Created")

                {

                    var responseBody = await response.Content.ReadAsStringAsync();

                    var result = new
                    {
                        response = responseBody,
                        testLogId = testLogId
                    };

                    return JsonConvert.SerializeObject(result);

                }

            }

            catch (Exception ex)

            {
                _logger.LogError(ex.Message, projectId);

                throw new Exception("Simulated from defectupdateeSaveAsync Method");

                // Console.WriteLine(ex.Message);

            }

            return "";

        }

        public async Task<string?> DefectLinkToTestLogs(string pid, int testLogId)
        {
            try

            {
                var requestBody = pid;

                var httpClient = _httpClientFactory.CreateClient();

                var request = new HttpRequestMessage(HttpMethod.Post, $"{BaseUrl}/test-logs/{testLogId}/defects");

                var token = ConfigSettings.Token;
                // Add the Authorization header with the bearer token 
                request.Headers.Add("Authorization", token);
                request.Content = new StringContent(requestBody, Encoding.UTF8, "application/json");


                var response = await httpClient.SendAsync(request);



                response.EnsureSuccessStatusCode();

                if (response.StatusCode.ToString() == "Created")

                {

                    var responseBody = await response.Content.ReadAsStringAsync();

                    return responseBody;

                }

            }

            catch (HttpRequestException ex)

            {
                _logger.LogError(ex.Message, projectId);
                // Console.WriteLine(httpRequestException.Message);
                throw new Exception("Simulated from DefectLinkToTestLogs Method");

            }
            return "";
        }

        [HttpPost]
        public async Task<IActionResult> LinkDefectsToTestLogs([FromBody] DefectLinkRequest request)
        {
            if (request == null || request.pid == null || !request.pid.Any() || request.testLogId <= 0)
            {
                return BadRequest("Invalid request data");
            }

            try
            {
                // Serialize the list of defect IDs to JSON
                var requestBody = System.Text.Json.JsonSerializer.Serialize(request.pid);
                var httpClient = _httpClientFactory.CreateClient();
                var httpRequest = new HttpRequestMessage(HttpMethod.Post, $"{BaseUrl}/test-logs/{request.testLogId}/defects");

                var token = ConfigSettings.Token;
                httpRequest.Headers.Add("Authorization", token);
                httpRequest.Content = new StringContent(requestBody, Encoding.UTF8, "application/json");

                var response = await httpClient.SendAsync(httpRequest);
                response.EnsureSuccessStatusCode();

                if (response.StatusCode == HttpStatusCode.Created)
                {
                    var responseBody = await response.Content.ReadAsStringAsync();
                    return Ok(responseBody);
                }

                return StatusCode((int)response.StatusCode, "Failed to link defects");
            }
            catch (HttpRequestException ex)
            {
                _logger.LogError(ex.Message, projectId);
                return StatusCode(500, "Internal server error");
                throw new Exception("Simulated from LinkDefectsToTestLogs Method");
            }
        }

        [HttpDelete("QTest/DeleteDefectFromTestLogAsync/{testLogId}")]
        public async Task<IActionResult> DeleteDefectFromTestLogAsync(int testLogId, [FromBody] DefectRequestModel request)
        {
            try
            {
                using (var client = new HttpClient())
                {
                    var requestMessage = new HttpRequestMessage(HttpMethod.Delete, $"{BaseUrl}/test-logs/{testLogId}/defects");

                    // Add the Authorization header with the bearer token 
                    var token = ConfigSettings.Token;
                    requestMessage.Headers.Add("Authorization", token);

                    var content = new StringContent($"[\"{request.DefectId}\"]", System.Text.Encoding.UTF8, "application/json");
                    requestMessage.Content = content;

                    var response = await client.SendAsync(requestMessage);
                    response.EnsureSuccessStatusCode();

                    //return Ok(new { success = true, message = "Defect unlinked successfully" });
                    return Json(new { success = true, message = "Defect unlinked successfully" });
                }
            }
            catch (HttpRequestException ex)
            {
                _logger.LogError(ex.Message, projectId);
                return BadRequest(new { success = false, message = "Failed to unlink defect" });
                throw new Exception("Simulated from DeleteDefectFromTestLogAsync Method");
            }
        }
        #endregion
        [HttpDelete]
        public async Task DeleteAttachment(int defectId, int attachmentId)
        {
            try
            {
                var httpClient = _httpClientFactory.CreateClient();
                var request = new HttpRequestMessage(HttpMethod.Delete, $"{BaseUrl}/defects/{defectId}/blob-handles/{attachmentId}");
                var token = ConfigSettings.Token;
                // Add the Authorization header with the bearer token 
                request.Headers.Add("Authorization", token);
                


                var response = await httpClient.SendAsync(request);
                response.EnsureSuccessStatusCode();

                if (response.IsSuccessStatusCode)
                {
                    Console.WriteLine($"Attachment {attachmentId} deleted successfully.");
                }
                else
                {
                    Console.WriteLine($"Failed to delete attachment {attachmentId}. Status: {response.StatusCode}");
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error deleting attachment: {ex.Message}");
            }
        }

        public async Task DeleteTestLogAttachment(int testLogId, int attachmentId)
        {
            try
            {
                var httpClient = _httpClientFactory.CreateClient();
                var request = new HttpRequestMessage(HttpMethod.Delete, $"{BaseUrl}/test-logs/{testLogId}/blob-handles/{attachmentId}");
                var token = ConfigSettings.Token;
                // Add the Authorization header with the bearer token 
                request.Headers.Add("Authorization", token);



                var response = await httpClient.SendAsync(request);
                response.EnsureSuccessStatusCode();

                if (response.IsSuccessStatusCode)
                {
                    Console.WriteLine($"Attachment {attachmentId} deleted successfully.");
                }
                else
                {
                    Console.WriteLine($"Failed to delete attachment {attachmentId}. Status: {response.StatusCode}");
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error deleting attachment: {ex.Message}");
            }
        }
        #region PUT API Call
        [HttpPut]
        public async Task<string> UpdateTestLog(int selectedTestRunId, int testLogId, int testCaseVersionId, int selectedstatusId, string selectedstatusName, string exeStartDate, string tableData)
        {
            _logger.LogInformation("Inside UpdateTestLog", projectId);
            _logger.LogInformation($"selectedTestRunId: {selectedTestRunId}", projectId);
            _logger.LogInformation($"testLogId: {testLogId}", projectId);
            _logger.LogInformation($"testCaseVersionId: {testCaseVersionId}", projectId);
            _logger.LogInformation($"selectedstatusId: {selectedstatusId}", projectId);
            _logger.LogInformation($"selectedstatusName: {selectedstatusName}", projectId);
            _logger.LogInformation($"selectedstatusName: {exeStartDate}", projectId);
            _logger.LogInformation($"tableData: {tableData}", projectId);
            try
            {

                var createdByFieldValue = @ViewData["DisplayName"];
                //var createdByFieldValueName = @ViewData["Username"];
                // Deserialize the tableData string into a JArray
                _logger.LogInformation("Inside UpdateTestLog Try", projectId);
                JArray testStepLogs = JArray.Parse(tableData); //Check for Null Values to be done           

                //Convert exeStartDate and exeEndDate to ISO 8601 format
                string isoStartDate = exeStartDate;
                string isoEndDate = ConvertCurrentTimeToISO();

                _logger.LogInformation($"isoStartDate: {isoStartDate}", projectId);
                _logger.LogInformation($"isoEndDate: {isoEndDate}", projectId);

                // Build the content dynamically
                var contentBuilder = new StringBuilder();
                contentBuilder.Append("{");
                contentBuilder.Append("\"test_case_version_id\":\"" + testCaseVersionId + "\",");
                contentBuilder.Append("\"exe_start_date\":\"" + isoStartDate + "\",");
                contentBuilder.Append("\"exe_end_date\":\"" + isoEndDate + "\",");
                contentBuilder.Append("\"status\":{");
                contentBuilder.Append("\"links\":[],");
                contentBuilder.Append("\"id\":\"" + selectedstatusId + "\",");
                contentBuilder.Append("\"name\":\"" + selectedstatusName + "\"");
                contentBuilder.Append("},");

                // Add properties field
                contentBuilder.Append("\"properties\":[");
                contentBuilder.Append("{");
                contentBuilder.Append("\"field_id\":\"" + CreatedByID + "\",");
                contentBuilder.Append("\"field_value\":\"" + createdByFieldValue + "\"");
                contentBuilder.Append("}");
                contentBuilder.Append("]");

                //// Iterate through jsonArray and testStepLogs simultaneously
                if (testStepLogs.Count > 0)
                {
                    contentBuilder.Append(",");
                    contentBuilder.Append("\"test_step_logs\":[");
                    for (int i = 0; i < testStepLogs.Count; i++)
                    {
                        JObject obj = (JObject)testStepLogs[i];
                        contentBuilder.Append("{");
                        contentBuilder.Append("\"test_step_id\":\"" + obj["testStepId"] + "\",");
                        contentBuilder.Append("\"test_step_log_id\":\"" + obj["testStepLogId"] + "\",");
                        contentBuilder.Append("\"status\":{");
                        contentBuilder.Append("\"links\":[],");
                        contentBuilder.Append("\"id\":\"" + obj["statusId"] + "\",");
                        contentBuilder.Append("\"name\":\"" + obj["statusName"] + "\"");
                        contentBuilder.Append("},");
                        contentBuilder.Append("\"actual_result\":\"" + obj["actualResult"] + "\",");
                        contentBuilder.Append("\"called_test_case_id\":\"" + obj["calledTestCaseId"] + "\"");
                        contentBuilder.Append("},");
                    }

                    if (testStepLogs.Count > 0)
                        contentBuilder.Remove(contentBuilder.Length - 1, 1); // Remove the trailing comma

                    contentBuilder.Append("]");

                }
                contentBuilder.Append("}");
                // Store the payload in a string variable
                string jsonPayload = contentBuilder.ToString();

                using (var client = new HttpClient())
                {
                    var request = new HttpRequestMessage(HttpMethod.Put, $"{BaseUrl}/test-runs/{selectedTestRunId}/test-logs/{testLogId}");
                    var token = ConfigSettings.Token;
                    // Add the Authorization header with the bearer token 
                    request.Headers.Add("Authorization", token);

                    var content = new StringContent(contentBuilder.ToString(), Encoding.UTF8, "application/json");
                    request.Content = content;

                    var testReq = await request.Content.ReadAsStringAsync();

                    _logger.LogInformation($"Payload: {testReq}", projectId);
                    var response = await client.SendAsync(request);
                    var res = response.EnsureSuccessStatusCode();

                    _logger.LogInformation($"Resonse: {res}", projectId);
                    var responseContent = await response.Content.ReadAsStringAsync();

                    return responseContent;
                }

            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, projectId);
                throw new Exception("Simulated from UpdateTestLog Method");
            }

        }

        [HttpPut]
        public async Task<string> UpdateTestRun(int itemId, string selectedValue, string selectedLabel)
        {
            try
            {
                var httpClient = _httpClientFactory.CreateClient();
                var request = new HttpRequestMessage(HttpMethod.Put, $"{BaseUrl}/test-runs/{itemId}");
                var token = ConfigSettings.Token;
                // Add the Authorization header with the bearer token 
                request.Headers.Add("Authorization", token);

                var content = new StringContent(
                    "{\n" +
                    "  \"properties\": [\n" +
                    "    {\n" +
                    "      \"field_id\": " + NonQAUsersID + ",\n" +
                    "      \"field_name\": \"" + "Non-QA User (UATNext Only)" + "\",\n" +
                    "      \"field_value\": \"" + selectedValue + "\",\n" +
                    "      \"field_value_name\": \"" + selectedLabel + "\"\n" +
                    "    }\n" +
                    "  ]\n" +
                    "}",
                    System.Text.Encoding.UTF8,
                    "application/json"
                );

                request.Content = content;

                var response = await httpClient.SendAsync(request);
                response.EnsureSuccessStatusCode();

                var responseBody = await response.Content.ReadAsStringAsync();
                return responseBody;
            }
            catch (HttpRequestException ex)
            {
                // Handle specific HTTP request exceptions
                _logger.LogError(ex.Message, projectId);
                throw new Exception("Simulated from UpdateTestRun Method");
            }
            catch (Exception ex)
            {
                // Handle other possible exceptions
                _logger.LogError(ex.Message, projectId);
                throw new Exception("Simulated from UpdateTestRun Method");

            }
            return "";
        }


        [HttpPut]
        public async Task<string> defectUpdateSaveAsync(IFormCollection formCollection)
        {

            try

            {
                var files = formCollection.Files;
                var defectId=formCollection["DefectId"];
                //var base64String = "";
                //object attachments = null;
                if (files.Count > 0)
                {
                    await UploadAttachments(formCollection.Files, defectId);

                }
                object dataObject;

                var properties = new List<object>

                {

    new

    {

        field_id = int.Parse(formCollection["Summary_field_id"]),

        field_name = formCollection["Summary_field_name"].ToString(),

        field_value = formCollection["Summary_field_value"].ToString()

    },

    new

    {

        field_id = int.Parse(formCollection["Description_field_id"]),

        field_name = formCollection["Description_field_name"].ToString(),

        field_value = formCollection["Description_field_value"].ToString()

    },

    new

    {

        field_id = int.Parse(formCollection["Category_id"]),

        field_name = formCollection["Category_name"].ToString(),

        field_value = formCollection["Category_value"].ToString(),

        field_value_name = formCollection["Category_value_name"].ToString()

    },

    new

    {

        field_id = int.Parse(formCollection["Status_id"]),

        field_name = formCollection["Status_name"].ToString(),

        field_value = formCollection["Status_value"].ToString(),

        field_value_name = formCollection["Status_value_name"].ToString()

    },

    new

    {

        field_id = int.Parse(formCollection["Severity_id"]),

        field_name = formCollection["Severity_name"].ToString(),

        field_value = formCollection["Severity_value"].ToString(),

        field_value_name = formCollection["Severity_value_name"].ToString()

    },

    new

    {

        field_id = int.Parse(formCollection["Priority_id"]),

        field_name = formCollection["Priority_name"].ToString(),

        field_value = formCollection["Priority_value"].ToString(),

        field_value_name = formCollection["Priority_value_name"].ToString()

    },

     new

          {

              field_id = int.Parse(formCollection["Affected_id"]),

              field_name = formCollection["Affected_name"].ToString(),

              field_value = formCollection["Affected_value"].ToString(),

              field_value_name = formCollection["Affected_value_name"].ToString()

          },

    new

    {

        field_id = int.Parse(formCollection["Module_id"]),

        field_name = formCollection["Module_name"].ToString(),

        field_value_name = formCollection["Module_value_name"].ToString()

    },

    new

    {

        field_id = int.Parse(formCollection["Reason_id"]),

        field_name = formCollection["Reason_name"].ToString(),

        field_value = formCollection["Reason_value"].ToString(),

        field_value_name = formCollection["Reason_value_name"].ToString()

    },

    new

    {

        field_id = int.Parse(formCollection["Type_id"]),

        field_name = formCollection["Type_name"].ToString(),

        field_value = formCollection["Type_value"].ToString(),

        field_value_name = formCollection["Type_value_name"].ToString()

    },

    new

    {

        field_id = int.Parse(formCollection["Team_id"]),

        field_name = formCollection["Team_name"].ToString(),

        field_value = formCollection["Team_value"].ToString(),

        field_value_name = formCollection["Team_value_name"].ToString()

    },
    new
    {

        field_id = int.Parse(formCollection["CreatedById_field_id"]),

        field_name = formCollection["CreatedById_field_name"].ToString(),

        field_value = formCollection["CreatedById_field_value"].ToString(),

       //field_value_name= formCollection["Category_value_name"].ToString()

    }
};
                if (!string.IsNullOrEmpty(formCollection["FixedRelBuild_value"]) && !string.IsNullOrEmpty(formCollection["FixedRelBuild_value_name"]))
                {
                    properties.Add(new

                    {

                        field_id = int.Parse(formCollection["FixedRelBuild_id"]),

                        field_name = formCollection["FixedRelBuild_name"].ToString(),

                        field_value = formCollection["FixedRelBuild_value"].ToString(),

                        field_value_name = formCollection["FixedRelBuild_value_name"].ToString()

                    });
                }

                if (!string.IsNullOrEmpty(formCollection["TargetReleaseBuild_value"]) && !string.IsNullOrEmpty(formCollection["TargetReleaseBuild_value_name"]))
                {
                    properties.Add(new

                    {

                        field_id = int.Parse(formCollection["TargetReleaseBuild_id"]),

                        field_name = formCollection["TargetReleaseBuild_name"].ToString(),

                        field_value = formCollection["TargetReleaseBuild_value"].ToString(),

                        field_value_name = formCollection["TargetReleaseBuild_value_name"].ToString()

                    });
                }

                if (!string.IsNullOrEmpty(formCollection["Application_value"]) && !string.IsNullOrEmpty(formCollection["Application_value_name"]))
                {
                    properties.Add(new

                    {

                        field_id = int.Parse(formCollection["Application_id"]),

                        field_name = formCollection["Application_name"].ToString(),

                        field_value = formCollection["Application_value"].ToString(),

                        field_value_name = formCollection["Application_value_name"].ToString()

                    });
                }

                if (!string.IsNullOrEmpty(formCollection["AssignedTo_value"]) && !string.IsNullOrEmpty(formCollection["AssignedTo_value_name"]))
                {
                    properties.Add(new

                    {

                        field_id = int.Parse(formCollection["AssignedTo_id"]),

                        field_name = formCollection["AssignedTo_name"].ToString(),

                        field_value = formCollection["AssignedTo_value"].ToString(),

                        field_value_name = formCollection["AssignedTo_value_name"].ToString()

                    });
                }

                    dataObject = new
                    {
                        properties = properties.ToArray(), // Convert the list to an array
                    };
                    //finalDataObject = dataObject;
                


                var requestBody = System.Text.Json.JsonSerializer.Serialize(dataObject);

                var httpClient = _httpClientFactory.CreateClient();

                var request = new HttpRequestMessage(HttpMethod.Put, $"{BaseUrl}/defects/{defectId}");

                var token = ConfigSettings.Token;
                // Add the Authorization header with the bearer token 
                request.Headers.Add("Authorization", token);

                request.Content = new StringContent(requestBody, Encoding.UTF8, "application/json");

                var response = await httpClient.SendAsync(request);


                response.EnsureSuccessStatusCode();

                if (response.StatusCode.ToString() == "Created")

                {

                    var responseBody = await response.Content.ReadAsStringAsync();

                    var result = new
                    {
                        response = responseBody
                    };

                    return JsonConvert.SerializeObject(result);

                }


            }

            catch (Exception ex)

            {
                _logger.LogError(ex.Message, projectId);

                throw new Exception("Simulated from defectCreateSaveAsync Method");

                // Console.WriteLine(ex.Message);

            }

            return "";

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

        #endregion
    }
}
