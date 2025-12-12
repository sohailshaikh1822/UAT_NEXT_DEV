using UAT_NextProj.Helper;
using UAT_NextProj.Models;

namespace UAT_NextProj.Common_API
{

    public static class TestStepFieldsId
    {
        public static int UATCategoryID { get; set; }
    }
        public class TestStepsFieldsAPI : CommonAPI
        {
            private readonly CommonLogger _logger;


            public TestStepsFieldsAPI(IHttpClientFactory httpClientFactory, CommonLogger commonLogger): base(httpClientFactory, commonLogger)
            {
                _logger = commonLogger;

            }
            public async Task<string> FetchUATCategoryValue()
            {
                try
                {
                    var response = await FetchFields(TestStepFieldsId.UATCategoryID, "test-steps");
                    return response;

                }
                catch (Exception ex)
                {
                    _logger.LogError(ex.Message, ProjectId);
                    return "";
                }
            }

        }
    }

