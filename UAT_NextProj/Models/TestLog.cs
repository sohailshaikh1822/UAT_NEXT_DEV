using Microsoft.AspNetCore.Mvc.Rendering;
using System;
using System.Collections.Generic;

namespace UAT_NextProj.Models
{
    // Root myDeserializedClass = JsonConvert.DeserializeObject<TestLogRoot>(myJsonResponse);
    public class TestLogCustomFieldInfo
    {
        public int id { get; set; }
        public string value { get; set; }
        public int objectId { get; set; }
        public string type { get; set; }
        public string name { get; set; }
        public string stripHTMLValue { get; set; }
        public bool propertyEditorComponent { get; set; }
    }

    public class TestLogLink
    {
        public string rel { get; set; }
        public string href { get; set; }
    }

    public class TestLogProperty
    {
        public int field_id { get; set; }
        public string field_name { get; set; }
        public object field_value { get; set; }
        public string field_value_name { get; set; }
    }

    public class TestLog
    {
        public List<TestLogLink> links { get; set; }
        public int id { get; set; }
        public int test_case_version_id { get; set; }
        public string exe_start_date { get; set; }
        public string exe_end_date { get; set; }
        public int user_id { get; set; }
        public List<object> attachments { get; set; }
        public int planned_exe_time { get; set; }
        public int actual_exe_time { get; set; }
        public bool automation { get; set; }
        public List<TestLogProperty> properties { get; set; }
        public TestLogStatus status { get; set; }
        public int result_number { get; set; }
        public List<TestLogTestStepLog> test_step_logs { get; set; }
        public TestLogTestCase test_case { get; set; }
        public List<TestLogDefect> defects { get; set; }
    }

    public class TestLogStatus
    {
        public List<object> links { get; set; }
        public int id { get; set; }
        public string name { get; set; }
    }

    public class TestLogTestCase
    {
        public List<TestLogLink> links { get; set; }
        public int id { get; set; }
        public string name { get; set; }
        public int order { get; set; }
        public string pid { get; set; }
        public DateTime created_date { get; set; }
        public DateTime last_modified_date { get; set; }
        public List<TestLogProperty> properties { get; set; }
        public string web_url { get; set; }
        public int parent_id { get; set; }
        public int test_case_version_id { get; set; }
        public string version { get; set; }
        public string description { get; set; }
        public string precondition { get; set; }
        public int creator_id { get; set; }
        public List<object> agent_ids { get; set; }
        public List<TestLogTestStep> test_steps { get; set; }
    }

    public class TestLogTestStep
    {
        public List<TestLogCustomFieldInfo> customFieldInfo { get; set; }
        public List<TestLogLink> links { get; set; }
        public int id { get; set; }
        public string description { get; set; }
        public string expected { get; set; }
        public int order { get; set; }
        public List<object> attachments { get; set; }
        public int group { get; set; }
        public string plain_value_text { get; set; }
        //public TestLogCalledTestCase called_test_case { get; set; }
    }
    //public class TestLogCalledTestCase
    //{
    //    public int id { get; set; }
    //}

    public class TestLogTestStepLog
    {
        public List<TestLogCustomFieldInfo> customFieldInfo { get; set; }
        public List<TestLogLink> links { get; set; }
        public int test_step_id { get; set; }
        public int test_step_log_id { get; set; }
        public int user_id { get; set; }
        public TestLogStatus status { get; set; }
        public string description { get; set; }
        public string expected_result { get; set; }
        public string actual_result { get; set; }
        public int order { get; set; }
        public int group { get; set; }
        public List<object> defects { get; set; }
        public DateTime exe_date { get; set; }
        public int tester_id { get; set; }
        public int called_test_case_id { get; set; }
    }
    public class TestLogDefect
    {
        public List<object> links { get; set; }
        public int id { get; set; }
        public int connection_id { get; set; }
        public string summary { get; set; }
        public string status { get; set; }
        public string pid { get; set; }
        public string description { get; set; }
    }

    public class TestRunFieldOption
    {
        public List<object> links { get; set; }
        public int value { get; set; }
        public string label { get; set; }
        public int order { get; set; }
        public bool is_default { get; set; }
        public bool is_active { get; set; }
        public string color { get; set; }
    }

    public class UATCategory
    {
        public List<object> links { get; set; }
        public int value { get; set; }
        public string label { get; set; }
        public int order { get; set; }
        public bool is_default { get; set; }
        public bool is_active { get; set; }
    }
}
