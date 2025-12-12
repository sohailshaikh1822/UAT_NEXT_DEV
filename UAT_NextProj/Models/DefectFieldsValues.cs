namespace UAT_NextProj.Models
{

    // Root myDeserializedClass = JsonConvert.DeserializeObject<List<Root>>(myJsonResponse);
    public class AllowedValue
    {
        public List<object> links { get; set; }
        public int value { get; set; }
        public string label { get; set; }
        public int order { get; set; }
        public bool is_default { get; set; }
        public bool is_active { get; set; }
        public string color { get; set; }
    }

    public class DefectFieldsValues
    {
        public List<Link> links { get; set; }
        public int id { get; set; }
        public string attribute_type { get; set; }
        public string label { get; set; }
        public bool required { get; set; }
        public bool constrained { get; set; }
        public int order { get; set; }
        public bool multiple { get; set; }
        public int data_type { get; set; }
        public bool searchable { get; set; }
        public bool free_text_search { get; set; }
        public bool system_field { get; set; }
        public string original_name { get; set; }
        public bool is_active { get; set; }
        public List<AllowedValue> allowed_values { get; set; }
        public string default_value { get; set; }
    }

    public class PrefilledFields
    {
        public int value { get; set; }
        public string label { get; set; }
    }

}
