using UAT_NextProj.Helper;

namespace UAT_NextProj.Common_API
{
    public static class DefectIds
    {
        public static int SummaryId { get; set; }
        public static int AffectedReleaseBuildId { get; set; }
        public static int DescriptionId { get; set; }
        public static int SeverityId { get; set; }
        public static int FixedReleaseBuildId { get; set; }
        public static int PriorityId { get; set; }
        public static int ModuleId { get; set; }
        public static int AssignedToId { get; set; }
        public static int NonQaUserID { get; set; }
        public static int StatusId { get; set; }
        public static int TypeId { get; set; }
        public static int TargetReleaseBuildId { get; set; }
        public static int ReasonId { get; set; }
        public static int CategoryId { get; set; }
        public static int ApplicationId { get; set; }
        public static int TeamId { get; set; }
        public static int CreatedById { get; set; }

    }
    public class DefectFieldAPI : CommonAPI
    {
        private readonly CommonLogger _logger;

        public DefectFieldAPI(IHttpClientFactory httpClientFactory, CommonLogger commonLogger) : base(httpClientFactory, commonLogger)
        {
            _logger = commonLogger;
        }

        public async Task<string> FetchAffectedReleaseBuildField()
        {

            try
            {
                var teamAllowedValues = await FetchFields(DefectIds.AffectedReleaseBuildId, "defects", 999);
                if (teamAllowedValues != null)
                {
                    return teamAllowedValues;
                }

            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, ProjectId);

            }
            return "";
        }

        public async Task<string> FetchSeverityField()
        {

            try
            {
                var teamAllowedValues = await FetchFields(DefectIds.SeverityId, "defects");
                if (teamAllowedValues != null)
                {
                    return teamAllowedValues;
                }

            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, ProjectId);

            }
            return "";
        }

        public async Task<string> FetchFixedReleaseBuildField()
        {

            try
            {
                var teamAllowedValues = await FetchFields(DefectIds.FixedReleaseBuildId, "defects", 999);
                if (teamAllowedValues != null)
                {
                    return teamAllowedValues;
                }

            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, ProjectId);

            }
            return "";
        }

        public async Task<string> FetchPriorityField()
        {

            try
            {
                var teamAllowedValues = await FetchFields(DefectIds.PriorityId, "defects");
                if (teamAllowedValues != null)
                {
                    return teamAllowedValues;
                }

            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, ProjectId);

            }
            return "";
        }

        public async Task<string> FetchModuleField()
        {

            try
            {
                var teamAllowedValues = await FetchFields(DefectIds.ModuleId, "defects");
                if (teamAllowedValues != null)
                {
                    return teamAllowedValues;
                }

            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, ProjectId);

            }
            return "";
        }

        public async Task<string> FetchAssignedToField()
        {

            try
            {
                var teamAllowedValues = await FetchFields(DefectIds.AssignedToId, "defects");
                if (teamAllowedValues != null)
                {
                    return teamAllowedValues;
                }

            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, ProjectId);

            }
            return "";
        }

        public async Task<string> FetchStatusField()
        {

            try
            {
                var teamAllowedValues = await FetchFields(DefectIds.StatusId, "defects");
                if (teamAllowedValues != null)
                {
                    return teamAllowedValues;
                }

            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, ProjectId);

            }
            return "";
        }

        public async Task<string> FetchTypeField()
        {

            try
            {
                var teamAllowedValues = await FetchFields(DefectIds.TypeId, "defects");
                if (teamAllowedValues != null)
                {
                    return teamAllowedValues;
                }

            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, ProjectId);

            }
            return "";
        }

        public async Task<string> FetchTargetReleaseBuildField()
        {

            try
            {
                var teamAllowedValues = await FetchFields(DefectIds.TargetReleaseBuildId, "defects", 999);
                if (teamAllowedValues != null)
                {
                    return teamAllowedValues;
                }

            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, ProjectId);

            }
            return "";
        }

        public async Task<string> FetchReasonField()
        {

            try
            {
                var teamAllowedValues = await FetchFields(DefectIds.ReasonId, "defects");
                if (teamAllowedValues != null)
                {
                    return teamAllowedValues;
                }

            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, ProjectId);

            }
            return "";
        }

        public async Task<string> FetchCategoryField()
        {

            try
            {
                var teamAllowedValues = await FetchFields(DefectIds.CategoryId, "defects");
                if (teamAllowedValues != null)
                {
                    return teamAllowedValues;
                }

            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, ProjectId);

            }
            return "";
        }


        public async Task<string> FetchApplicationField()
        {

            try
            {
                var teamAllowedValues = await FetchFields(DefectIds.ApplicationId, "defects", 999);
                if (teamAllowedValues != null)
                {
                    return teamAllowedValues;
                }

            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, ProjectId);

            }
            return "";
        }



        public async Task<string> FetchTeamField()
        {

            try
            {
                var teamAllowedValues = await FetchFields(DefectIds.TeamId, "defects");
                if (teamAllowedValues != null)
                {
                    return teamAllowedValues;
                }

            }
            catch (Exception ex)
            {
                _logger.LogError(ex.Message, ProjectId);

            }
            return "";
        }
    }


}
