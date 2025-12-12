namespace UAT_NextProj.Models
{
    //public class AllUsers
    //{
    //    // Public properties
    //    public int value { get; set; }
    //    public string label { get; set; }
    //    public int order { get; set; }
    //    public bool is_default { get; set; }
    //    public bool is_active { get; set; }

    //    // Static factory method to create FieldValues only if is_active is true
    //    public static AllUsers CreateIfActive(int value, string label, int order, bool isDefault, bool isActive)
    //    {
    //        if (isActive)
    //        {
    //            return new AllUsers
    //            {
    //                value = value,
    //                label = label,
    //                order = order,
    //                is_default = isDefault,
    //                is_active = isActive
    //            };
    //        }
    //        // Return null if is_active is false, meaning the object won't be created
    //        return null;
    //    }
    //}

    public class FieldValues
    {
        // Public properties
        public int value { get; set; }
        public string label { get; set; }
        public int order { get; set; }
        public bool is_default { get; set; }
        public bool is_active { get; set; }

    }
}
