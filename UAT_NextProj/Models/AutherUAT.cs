namespace UAT_NextProj.Models
{
    //Model for FetchRequirements
    public class AuthLink
    {
        public string rel { get; set; }
        public string href { get; set; }
    }
    public class AuthProperty
    {
        private string _fieldValue;
        private string _fieldValueName;

        public int field_id { get; set; }
        public string field_name { get; set; }
        public string field_value
        {
            get { return _fieldValue; }
            set
            {
                if (field_name == "Assigned To") // Replace with the actual field name
                {
                    _fieldValue = RemoveBrackets(value);
                }
                else
                {
                    _fieldValue = value;
                }
            }
        }
        public string field_value_name
        {
            get { return _fieldValueName; }
            set
            {
                if (field_name == "Assigned To") // Replace with the actual field name
                {
                    _fieldValueName = RemoveBrackets(value);
                }
                else
                {
                    _fieldValueName = value;
                }
            }
        }

        private string RemoveBrackets(string input)
        {
            if (string.IsNullOrEmpty(input))
                return input;

            return input.Trim('[', ']');
        }
    }
    public class Requirement
    {
        public List<AuthLink> links { get; set; }
        public int id { get; set; }
        public string name { get; set; }
        public int order { get; set; }
        public string pid { get; set; }
        public DateTime created_date { get; set; }
        public DateTime last_modified_date { get; set; }
        public List<AuthProperty> properties { get; set; }
        public string web_url { get; set; }
        public int parent_id { get; set; }
    }
    //Model for FetchModule   
    public class ModuleDetails
    {
        public List<AuthLink> links { get; set; }
        public int id { get; set; }
        public string name { get; set; }
        public int order { get; set; }
        public string pid { get; set; }
        public DateTime created_date { get; set; }
        public DateTime last_modified_date { get; set; }
        public int parent_id { get; set; }
        public string description { get; set; }
        public bool shared { get; set; }
        public bool recursive { get; set; }
    }
    //Model for FetchLinkedTestCases
    public class LinkedTestCasesObject
    {
        public int id { get; set; }
        public string pid { get; set; }
        public string link_type { get; set; }
        public string self { get; set; }
    }
    public class LinkedTestCases
    {
        public int id { get; set; }
        public List<LinkedTestCasesObject> objects { get; set; }
    }
    //Model for FetchTestCaseFromIds
    public class TCCalledTestCase
    {
        public List<AuthLink> links { get; set; }
        public int id { get; set; }
        public string name { get; set; }
        public int order { get; set; }
        public string pid { get; set; }
        public DateTime created_date { get; set; }
        public DateTime last_modified_date { get; set; }
        public List<AuthProperty> properties { get; set; }
        public string web_url { get; set; }
        public int parent_id { get; set; }
        public int test_case_version_id { get; set; }
        public string version { get; set; }
        public string description { get; set; }
        public string precondition { get; set; }
        public int creator_id { get; set; }
        public List<object> agent_ids { get; set; }
        public List<object> test_steps { get; set; }
    }
    public class TCCustomFieldInfo
    {
        public int id { get; set; }
        public string value { get; set; }
        public int objectId { get; set; }
        public string type { get; set; }
        public string name { get; set; }
        public string stripHTMLValue { get; set; }
        public bool propertyEditorComponent { get; set; }
    }
    public class TCItem
    {
        public List<AuthLink> links { get; set; }
        public int id { get; set; }
        public string name { get; set; }
        public int order { get; set; }
        public string pid { get; set; }
        public DateTime created_date { get; set; }
        public DateTime last_modified_date { get; set; }
        public List<AuthProperty> properties { get; set; }
        public string web_url { get; set; }
        public List<object> attachments { get; set; }
        public int parent_id { get; set; }
        public int test_case_version_id { get; set; }
        public string version { get; set; }
        public string description { get; set; }
        public string precondition { get; set; }
        public int creator_id { get; set; }
        public List<object> agent_ids { get; set; }
        public List<TCTestStep> test_steps { get; set; }
    }
    public class TCTestStep
    {
        public List<TCCustomFieldInfo> customFieldInfo { get; set; }
        public string expectedResult { get; set; }
        public List<AuthLink> links { get; set; }
        public int id { get; set; }
        public string description { get; set; }
        public string expected { get; set; }
        public int order { get; set; }
        public List<object> attachments { get; set; }
        public int group { get; set; }
        public string plain_value_text { get; set; }
        public TCCalledTestCase called_test_case { get; set; }
    }
    public class TestCaseDetails
    {
        public List<object> links { get; set; }
        public int page { get; set; }
        public int page_size { get; set; }
        public int total { get; set; }
        public int totalEntries { get; set; }
        public int totalBatches { get; set; }
        public int pageNumber { get; set; }
        public List<TCItem> items { get; set; }
    }
    //Model for FetchTestSteps
    public class TestStepsCalledTestCase
    {
        public List<AuthProperty> links { get; set; }
        public int id { get; set; }
        public string name { get; set; }
        public int order { get; set; }
        public string pid { get; set; }
        public DateTime created_date { get; set; }
        public DateTime last_modified_date { get; set; }
        public List<AuthProperty> properties { get; set; }
        public string web_url { get; set; }
        public int parent_id { get; set; }
        public int test_case_version_id { get; set; }
        public string version { get; set; }
        public string description { get; set; }
        public string precondition { get; set; }
        public int creator_id { get; set; }
        public List<object> agent_ids { get; set; }
        public List<TestStep> test_steps { get; set; }
    }
    public class TestStepsCustomFieldInfo
    {
        public int id { get; set; }
        public string value { get; set; }
        public int objectId { get; set; }
        public string type { get; set; }
        public string name { get; set; }
        public string stripHTMLValue { get; set; }
        public bool propertyEditorComponent { get; set; }
    }
    public class TestCaseSteps
    {
        public List<AuthLink> links { get; set; }
        public int id { get; set; }
        public string name { get; set; }
        public int order { get; set; }
        public string pid { get; set; }
        public DateTime created_date { get; set; }
        public DateTime last_modified_date { get; set; }
        public List<AuthProperty> properties { get; set; }
        public string web_url { get; set; }
        public int parent_id { get; set; }
        public int test_case_version_id { get; set; }
        public string version { get; set; }
        public string description { get; set; }
        public string precondition { get; set; }
        public int creator_id { get; set; }
        public List<object> agent_ids { get; set; }
        public List<TestStep> test_steps { get; set; }
    }
    public class TestStep
    {
        public List<TestStepsCustomFieldInfo> customFieldInfo { get; set; }
        public List<AuthLink> links { get; set; }
        public int id { get; set; }
        public string description { get; set; }
        public string expected { get; set; }
        public int order { get; set; }
        public List<object> attachments { get; set; }
        public string plain_value_text { get; set; }
        public TestStepsCalledTestCase called_test_case { get; set; }
        public int group { get; set; }
        public bool IsCalledTestCase { get; set; } // New property to indicate if it's a called test case
        public int CalledTestCaseId { get; set; } // New property to store called test case id
        public string CalledTestCaseName { get; set; } // New property to store called test case name
        public int ParentTestStepId { get; set; } // New property to store parent test step id
    }
    public class ResponseObject
    {
        public string Id { get; set; }
    }
    public class TestCaseData
    {
        public string name { get; set; }
        public List<TestCaseCreationProperty> properties { get; set; }
        public string description { get; set; }
        public string precondition { get; set; }
        public int parent_id { get; set; }
    }
    public class TestCaseCreationProperty

    {

        public int field_id { get; set; }
        public string field_name { get; set; }
        public string field_value { get; set; }
        public string field_value_name { get; set; }

    }
    public class BatchData
    {
        public int Key { get; set; }
        public List<int> Value { get; set; }
    }



}
