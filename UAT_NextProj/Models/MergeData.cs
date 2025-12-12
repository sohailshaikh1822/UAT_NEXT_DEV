namespace UAT_NextProj.Models
{
    public class MergeData
    {
        public List<TestLog> TestLogs { get; set; } // Assuming YourLogType is the type of testLogs
        public List<ExecTestRun> TestExecution { get; set; } // Assuming YourExecutionType is the type of testExecution
        public List<TestRunFieldOption> StatusOptions { get; set; } // Assuming YourStatusType is the type of statusOptions
        public List<UATCategory> CategoryOptions { get; set; } // Assuming YourStatusType is the type of statusOptions
    }
}
