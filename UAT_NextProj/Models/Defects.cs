namespace UAT_NextProj.Models
{
    public class DefectLink
    {
        public string rel { get; set; }
        public string href { get; set; }
    }
    public class DefectProperty
    {
        public int field_id { get; set; }
        public string field_name { get; set; }
        public object field_value { get; set; }
        public string field_value_name { get; set; }
    }
    public class Defects
    {
        public List<DefectLink> links { get; set; }
        public List<DefectProperty> properties { get; set; }

        public int id { get; set; }

        public string pid { get; set; }

        public int submitter_id { get; set; }

        public int last_modified_user_id { get; set; }

        public string web_url { get; set; }
    }

    public class DefectLinkRequest
    {
        public List<string> pid { get; set; }
        public int testLogId { get; set; }
    }

    public class DefectRequestModel
    {
        public string DefectId { get; set; }
    }
}
