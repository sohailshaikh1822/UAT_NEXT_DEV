using System;
using System.Collections.Generic;

namespace UAT_NextProj.Models
{
    // Root myDeserializedClass = JsonConvert.DeserializeObject<Root>(myJsonResponse);
    public class TestRunItem
    {
        public int parentId { get; set; }
        public string parentType { get; set; }
        public string automation { get; set; }
        public int testCaseId { get; set; }
        public List<TestRunLink> links { get; set; }
        public int id { get; set; }
        public string name { get; set; }
        public int order { get; set; }
        public string pid { get; set; }
        public DateTime created_date { get; set; }
        public DateTime last_modified_date { get; set; }
        public List<TestRunProperty> properties { get; set; }
        public TestCase test_case { get; set; }
        public LatestTestLog latest_test_log { get; set; }
        public int test_case_version_id { get; set; }
        public string test_case_version { get; set; }
        public int creator_id { get; set; }
    }

    public class TestRunLink
    {
        public string rel { get; set; }
        public string href { get; set; }
    }

    public class TestRunProperty
    {
        public int field_id { get; set; }
        public string field_name { get; set; }
        public object field_value { get; set; }
        public string field_value_name { get; set; }
    }

    public class TestRun
    {
        public List<object> links { get; set; }
        public int page { get; set; }
        public int page_size { get; set; }
        public int total { get; set; }
        public List<TestRunItem> items { get; set; }
    }

    public class TestCase
    {
        public List<object> links { get; set; }
        public int id { get; set; }
    }


    public class TestCasePid
    {
        public int id { get; set; }
        public string pid { get; set; }
        public List<TestCaseProperty> properties { get; set; }
        public string version { get; set; }
    }

    public class TestCaseProperty
    {
        public int field_id { get; set; }
        public string field_name { get; set; }
        public string field_value { get; set; }
        public string field_value_name { get; set; }
    }
    public class LatestTestLog
    {
        public string status { get; set; }
        public int id { get; set; }
        public DateTime exe_start_date { get; set; }
        public DateTime exe_end_date { get; set; }
    }
}
