using Newtonsoft.Json;

using System.Text.Json.Serialization;



public class Link

{

    public string rel { get; set; }

    public string href { get; set; }

}



public class Property

{

    public int field_id { get; set; }

    public string field_name { get; set; }

    public object field_value { get; set; }

    public string field_value_name { get; set; }

}



public class ResponseApiModel

{

    public List<Link> links { get; set; }

    public int id { get; set; }

    public string name { get; set; }

    public int order { get; set; }

    public string pid { get; set; }

    public DateTime created_date { get; set; }

    public DateTime last_modified_date { get; set; }

    public string web_url { get; set; }

    public int target_release_id { get; set; }



    [JsonPropertyName("test-cycles")]

    public List<TestCycle> testcycles { get; set; }



    [JsonPropertyName("test-suites")]

    public List<TestSuite> testsuites { get; set; }

    public string description { get; set; }

}



public class TestCycle

{

    public List<Link> links { get; set; }

    public int id { get; set; }

    public string name { get; set; }

    public int order { get; set; }

    public string pid { get; set; }

    public DateTime created_date { get; set; }

    public DateTime last_modified_date { get; set; }

    public string web_url { get; set; }

    public int target_release_id { get; set; }

    [JsonPropertyName("test-cycles")]

    public List<TestCycle>? testcycles { get; set; }

    [JsonPropertyName("test-suites")]



    public List<TestSuite>? testsuites { get; set; }

}



public class TestSuite

{

    public List<Link> links { get; set; }

    public int id { get; set; }

    public string name { get; set; }

    public int order { get; set; }

    public string pid { get; set; }

    public DateTime created_date { get; set; }

    public DateTime last_modified_date { get; set; }

    public List<Property> properties { get; set; }

    public string web_url { get; set; }

}



