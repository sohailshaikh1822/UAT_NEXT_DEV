namespace UAT_NextProj.Models
{
    

    public class Attachment
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public int Artifact_id { get; set; } // this is object_id ie defect_id
    }

}
