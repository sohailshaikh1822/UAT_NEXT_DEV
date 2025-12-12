using UAT_NextProj.Models;

namespace UAT_NextProj.ViewModels
{
    public class RequirementDetailsViewModel
    {
        public Requirement Requirements { get; set; }
        public ModuleDetails ModuleDetails { get; set; }
        public TestCaseDetails TestCaseDetails { get; set; }  // Single object
        public Dictionary<int, List<int>> BatchedTestCaseIds { get; set; }

    }

    public class TestCaseDetailsViewModel
    {
        public string RequirementsPid { get; set; }
        public string RequirementsName { get; set; }
        public TestCaseSteps TestCaseSteps { get; set; }
        public List<FieldValues> AutomationFieldValues { get; set; }
        public List<FieldValues> StatusFieldValues { get; set; }
        public List<FieldValues> TypeFieldValues { get; set; }
        public List<FieldValues> AssignedToFieldValues { get; set; }
        public List<FieldValues> NonQaUserFieldValues { get; set; }
        public List<FieldValues> PriorityFieldValues { get; set; }
        public List<UATCategory> UATCategoryFieldValues { get; set; }
    }

    public class DefectViewModel
    {
        //public DefectAllowedValues DefectFieldsAllowedValues { get; set; }  
        public List<Attachment> Attachments { get; set; }
    }
}
