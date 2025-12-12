namespace UAT_NextProj.Models
{

    public class TestRunData
    {
        public int SelectedTestRunId { get; set; }
        public string SelectedProjectName { get; set; }
        public string SelectedReleaseName { get; set; }
        public string SelectedTestCycleName { get; set; }
        public string SelectedTestSuiteName { get; set; }
        public string SelectedTestRunName { get; set; }
        public string SelectedTestRunPid { get; set; }
        public string SelectedTestRunTestCasePid { get; set; }
        public string SelectedTestRunStatus { get; set; }
        public string SelectedAssignTo { get; set; }
        public string Precondition { get; set; }
        public string BusinessUser { get; set; }
        //public double TestCaseVersion { get; set; }
        //public string testCaseVersionId { get; set; }
        //public string exeStartDate { get; set; }
        //public string exeEndDate { get; set; }
        //public string logstatusId { get; set; }
        //public string statusName { get; set; }
        //public bool isLatestTestLogAvailable { get; set; }
    }

    public class TestRunDetails
    {
        public string name { get; set; }
        public string pid { get; set; }
        public int id { get; set; }
    }

}
