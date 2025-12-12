namespace UAT_NextProj.Common_API
{
    public class ConfigSettings
    {
        public static string? Token { get; set; }
        public static string? BaseUrl { get; set; }
        public static int ProjectId { get; set; }
        public static string? ReleaseId { get; set; }
        public static int ModuleProjectId { get; set; }
        public static int TestCaseDestinationModuleId { get; set; }
        public static string? logOutUrl { get; set; }

        public static void SetConfig(IConfiguration configuration)
        {
            Token = configuration.GetValue<string>("Authorization");
            ProjectId = configuration.GetValue<int>("projectId");
            ModuleProjectId = configuration.GetValue<int>("ModuleProjectId");
            BaseUrl = configuration.GetValue<string>("BaseUrl") + ConfigSettings.ProjectId;
            ReleaseId = configuration.GetValue<string>("ReleaseId");
            TestCaseDestinationModuleId = configuration.GetValue<int>("TestCaseDestinationModuleId");
            logOutUrl = configuration.GetValue<string>("logOutUrl");

            RequirementIds.TeamId = configuration.GetValue<int>("RequirementsFields:TeamID");

            TestCaseIds.StatusID = configuration.GetValue<int>("TestCaseFields:StatusID");
            TestCaseIds.TypeID = configuration.GetValue<int>("TestCaseFields:TypeID");
            TestCaseIds.PriorityID = configuration.GetValue<int>("TestCaseFields:PriorityID");
            TestCaseIds.AssignedToID = configuration.GetValue<int>("TestCaseFields:AssignedToID");
            TestCaseIds.NonQaUserID = configuration.GetValue<int>("TestCaseFields:NonQaUserID");
            TestCaseIds.AutomationID = configuration.GetValue<int>("TestCaseFields:AutomationID");
            TestCaseIds.CreatedByID = configuration.GetValue<int>("TestCaseFields:CreatedByID");

            TestRunFieldIds.NonQAUsersID = configuration.GetValue<int>("TestRunFields:NonQAUsersID");
            TestRunFieldIds.QAUsersID = configuration.GetValue<int>("TestRunFields:QAUsersID");
            TestRunFieldIds.StatusID = configuration.GetValue<int>("TestRunFields:StatusID");
            TestRunFieldIds.CreatedByID = configuration.GetValue<int>("TestRunFields:CreatedByID");

            TestStepFieldsId.UATCategoryID = configuration.GetValue<int>("TestStepsFields:UATCategoryID");

            DefectIds.SummaryId = configuration.GetValue<int>("DefectFields:SummaryId");
            DefectIds.DescriptionId = configuration.GetValue<int>("DefectFields:DescriptionId");
            DefectIds.AffectedReleaseBuildId = configuration.GetValue<int>("DefectFields:AffectedReleaseBuildId");
            DefectIds.SeverityId = configuration.GetValue<int>("DefectFields:SeverityId");
            DefectIds.FixedReleaseBuildId = configuration.GetValue<int>("DefectFields:FixedReleaseBuildId");
            DefectIds.PriorityId = configuration.GetValue<int>("DefectFields:PriorityId");
            DefectIds.ModuleId = configuration.GetValue<int>("DefectFields:ModuleId");
            DefectIds.AssignedToId = configuration.GetValue<int>("DefectFields:AssignedToId");
            DefectIds.NonQaUserID = configuration.GetValue<int>("DefectFields:NonQaUserID");
            DefectIds.StatusId = configuration.GetValue<int>("DefectFields:StatusId");
            DefectIds.TypeId = configuration.GetValue<int>("DefectFields:TypeId");
            DefectIds.TargetReleaseBuildId = configuration.GetValue<int>("DefectFields:TargetReleaseBuildId");
            DefectIds.ReasonId = configuration.GetValue<int>("DefectFields:ReasonId");
            DefectIds.CategoryId = configuration.GetValue<int>("DefectFields:CategoryId");
            DefectIds.ApplicationId = configuration.GetValue<int>("DefectFields:ApplicationId");
            DefectIds.CreatedById = configuration.GetValue<int>("DefectFields:CreatedById");
            DefectIds.TeamId = configuration.GetValue<int>("DefectFields:TeamId");

        }
    }
}
