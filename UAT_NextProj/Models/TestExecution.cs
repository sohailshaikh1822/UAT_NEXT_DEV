using System;
using System.Collections.Generic;

namespace UAT_NextProj.Models
{
    // Root myDeserializedClass = JsonConvert.DeserializeObject<ExecRoot>(myJsonResponse);
    // Root myDeserializedClass = JsonConvert.DeserializeObject<Root>(myJsonResponse);
    public class ExecCalledTestCase
    {
        public List<ExecLink> links { get; set; }
        public int id { get; set; }
        public string name { get; set; }
        public int order { get; set; }
        public string pid { get; set; }
        public DateTime created_date { get; set; }
        public DateTime last_modified_date { get; set; }
        public List<ExecProperty> properties { get; set; }
        public string web_url { get; set; }
        public int parent_id { get; set; }
        public int test_case_version_id { get; set; }
        public string version { get; set; }
        public string description { get; set; }
        public string precondition { get; set; }
        public int creator_id { get; set; }
        public List<object> agent_ids { get; set; }
        public List<ExecTestStep> test_steps { get; set; }
    }

    public class ExecTestStep
    {
        public List<ExecCustomFieldInfo> customFieldInfo { get; set; }
        public List<Link> links { get; set; }
        public int id { get; set; }
        public string description { get; set; }
        public string expected { get; set; }
        public int order { get; set; }
        public List<object> attachments { get; set; }
        public int group { get; set; }
        public ExecInformation information { get; set; }
        public string plain_value_text { get; set; }
        public List<object> parameter_values { get; set; }
        public ExecCalledTestCase called_test_case { get; set; }
        public bool IsCalledTestCase { get; set; } // New property to indicate if it's a called test case
        public int CalledTestCaseId { get; set; } // New property to store called test case id
        public string CalledTestCaseName { get; set; } // New property to store called test case name
        public int ParentTestStepId { get; set; } // New property to store parent test step id
    }

    public class ExecCustomFieldInfo
    {
        public int id { get; set; }
        public string value { get; set; }
        public int objectId { get; set; }
        public string type { get; set; }
        public string name { get; set; }
        public string stripHTMLValue { get; set; }
        public bool propertyEditorComponent { get; set; }
    }

    public class ExecDescriptionInfo
    {
        public List<object> parameters { get; set; }
        public string rawText { get; set; }
        public List<object> editedParameters { get; set; }
        public string htmlText { get; set; }
        public string plainText { get; set; }
        public string plainValueText { get; set; }
        public string valueText { get; set; }
    }

    public class ExecExpectedResultInfo
    {
        public List<object> parameters { get; set; }
        public string rawText { get; set; }
        public List<object> editedParameters { get; set; }
        public string htmlText { get; set; }
        public string plainText { get; set; }
        public string plainValueText { get; set; }
        public string valueText { get; set; }
    }

    public class ExecInformation
    {
        public object description { get; set; }
        public ExecDescriptionInfo descriptionInfo { get; set; }
        public object expectedResult { get; set; }
        public object actualResult { get; set; }
        public ExecExpectedResultInfo expectedResultInfo { get; set; }
        public object customFieldInfo { get; set; }
    }

    public class ExecLink
    {
        public string rel { get; set; }
        public string href { get; set; }
    }

    public class ExecProperty
    {
        public int field_id { get; set; }
        public string field_name { get; set; }
        public object field_value { get; set; }
        public string field_value_name { get; set; }
    }

    public class ExecTestRun
    {
        public int parentId { get; set; }
        public string parentType { get; set; }
        public string automation { get; set; }
        public int testCaseId { get; set; }
        public List<ExecLink> links { get; set; }
        public int id { get; set; }
        public string name { get; set; }
        public int order { get; set; }
        public string pid { get; set; }
        public DateTime created_date { get; set; }
        public DateTime last_modified_date { get; set; }
        public List<ExecProperty> properties { get; set; }
        public ExecTestCase test_case { get; set; }
        public int test_case_version_id { get; set; }
        public string test_case_version { get; set; }
        public int creator_id { get; set; }
    }

    public class ExecTestCase
    {
        public List<ExecLink> links { get; set; }
        public int id { get; set; }
        public string name { get; set; }
        public int order { get; set; }
        public string pid { get; set; }
        public DateTime created_date { get; set; }
        public DateTime last_modified_date { get; set; }
        public List<ExecProperty> properties { get; set; }
        public string web_url { get; set; }
        public int parent_id { get; set; }
        public int test_case_version_id { get; set; }
        public string version { get; set; }
        public string description { get; set; }
        public string precondition { get; set; }
        public int creator_id { get; set; }
        public List<object> agent_ids { get; set; }
        public List<ExecTestStep> test_steps { get; set; }
    }





}
