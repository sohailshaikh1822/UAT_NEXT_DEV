@allowed(                                                                                                                                                                                                                                                                                                                                                                                                                                                             
  [
    'dev'
    'stg'
    'uat'
  ]
)
@description('App Environment')
param environment string 

//Parameters populated with reasonable defaults

@description('Name of the resource group')
param resourceGroupName string

@description('The resource name')
param appServicePlanName string = 'uatnext-app-plan'

@description('Name of the resource SKU.')
param appServicePlanSKUName string = 'B1'

@description('Service tier of the resource SKU.')
param appServicePlanSKUTier string = 'Basic'

@description('Size specifier of the resource SKU.')
param appServicePlanSKUSize string = 'B1'

@description('Family code of the resource SKU.')
param appServicePlanSKUFamily string = 'B'

@description('Current number of instances assigned to the resource.')
param appServicePlanSKUCapacity int = 1

@description('Kind of resource.')
param appServicePlanKind string = 'linux'

@description('If Linux app service plan true, false otherwise.')
param appServicePlanReserved bool = true

@description('Name of the VNET')
param vnetName string = 'uatnext-vnet'

@description('Name of the subnet')
param subnet1Name string = 'uatnext-snet1' 

@description('Name of the web app. Passed through the pipeline')
param webAppName string = 'uatnext-webapp'

@description('Name of the key vault')
param kvName string = 'uatnext-kv'

@description('SKU name of the key vault')
param kvSKUName string

@description('enabledForDeployment value of the key vault')
param kvEnabledTemplateDeployment bool

@description('Tells what traffic can bypass network rules')
param kvByPass string

@description('Read-write permissions on the KV ')
param kvReadWritePerms array = [ 'get', 'list', 'set']

@description('Admin permissions on the KV ')
param kvAdminPerms array = [ 'get', 'list', 'set', 'delete', 'purge', 'recover', 'backup', 'restore']

@description('Developer requiring full access to the KV')
param kvAdminUsersObjectIds array = ['c2965331-a2e3-49f3-9dd0-bbd881c4d0f6']

@description('wsfed object')
param wsfed object

@description('Qtest base URL')
param baseUrl string

@description('Microsoft logout URL')
param logOutUrl string

@description('Qtest Auth Token')
param authToken string

@description('Application insights connection string')
param appInsightConnectionString string

@description('Qtest project ID')
param projectId int

@description('Qtest release id')
param releaseId string

@description('Qtest module project id')
param moduleProjectId int

@description('Qtest test case destination module project id')
param testCaseDestinationModuleId int

@description('test run fields json object')
param testRunFields object

@description('test case fields json object')
param testCaseFields object

@description('requirements fields json object')
param requirementsFields object

@description('test steps fields json object')
param testStepsFields object

@description('Defect fields json object')
param defectFields object

@description('pdfUrls json object')
param pdfUrls object

@description('videoUrls json object')
param videoUrls object



targetScope = 'resourceGroup'

/*
Due to a current limitation, resource group creation cannot be modularized if you want to use it as a scope
https://github.com/Azure/bicep/issues/4992
*/

// module resourceGroup 'modules/resourceGroups/resourceGroup.bicep' = {
//   name: resourceGroupName
//   params: {
//     resourceGroupName: resourceGroupName
//   }
// }

resource targetResourceGroup 'Microsoft.Resources/resourceGroups@2021-04-01' existing = {
  scope: subscription()
  name: resourceGroupName 
}


module appServicePlan 'modules/serverFarms/appServicePlan.bicep' = {
  name: appServicePlanName
  scope: targetResourceGroup
  params: {
    location: targetResourceGroup.location
    appServicePlanKind: appServicePlanKind
    appServicePlanName:  appServicePlanName
    appServicePlanReserved: appServicePlanReserved
    appServicePlanSKUCapacity: appServicePlanSKUCapacity
    appServicePlanSKUFamily: appServicePlanSKUFamily
    appServicePlanSKUName: appServicePlanSKUName
    appServicePlanSKUSize: appServicePlanSKUSize
    appServicePlanSKUTier: appServicePlanSKUTier
  }
}


module network 'modules/networks/vnet.bicep' = {
  name: vnetName
  scope: targetResourceGroup
  params: {
    subnet1Name: subnet1Name
    vnetName: vnetName
    location: targetResourceGroup.location
  }
}


module webApp 'modules/sites/appService.bicep' = {
  name: webAppName 
  scope: targetResourceGroup
  params: {
    webAppName: webAppName
    webAppLocation: targetResourceGroup.location
    webAppServerFarmId: appServicePlan.outputs.planId
    subnetId: network.outputs.subnet1Id
    vnetName: vnetName
    appSettings: [
        {
          name: 'WEBSITE_RUN_FROM_PACKAGE'
          value: '1'
        }
        {
          name: 'APPINSIGHTS_INSTRUMENTATIONKEY'
          value: 'fffd5818-9130-48f3-80e6-a467ddaa5035'
        }
        {
          name: 'APPINSIGHTS_PROFILERFEATURE_VERSION'
          value: '1.0.0'
        }
        {
          name:  'APPINSIGHTS_SNAPSHOTFEATURE_VERSION'
          value: '1.0.0'
        }
        {
          name: 'APPLICATIONINSIGHTS_CONNECTION_STRING'
          value: appInsightConnectionString
        }
        {
          name: 'ApplicationInsightsAgent_EXTENSION_VERSION'
          value: '~2'
        }
        {
          name: 'DiagnosticServices_EXTENSION_VERSION'
          value: '~3'
        }
        {
          name: 'InstrumentationEngine_EXTENSION_VERSION'
          value: 'disabled'
        }
        {
          name: 'SnapshotDebugger_EXTENSION_VERSION'
          value: 'disabled'
        }
        {
          name: 'WEBSITE_NODE_DEFAULT_VERSION'
          value: '6.9.1'
        }
        {
          name: 'XDT_MicrosoftApplicationInsights_BaseExtensions'
          value: 'disabled'
        }
        {
          name: 'XDT_MicrosoftApplicationInsights_Java'
          value: '1'
        }
        {
          name: 'XDT_MicrosoftApplicationInsights_Mode'
          value: 'recommended'
        }
        {
          name: 'XDT_MicrosoftApplicationInsights_NodeJS'
          value: '1'
        }
        {
          name: 'XDT_MicrosoftApplicationInsights_PreemptSdk'
          value: 'disabled'
        }
        {
          name: 'Wsfed__Realm'
          value: wsfed.Realm
        }
        {
          name: 'Wsfed__MetaAddress'
          value: wsfed.MetaAddress
        }
        {
          name: 'BaseUrl'
          value: baseUrl
        }
        {
          name: 'LogOutUrl'
          value: logOutUrl
        }
        {
          name: 'Authorization'
          value: authToken
        }
        {
          name: 'ProjectId'
          value: projectId
        }
        {
          name: 'ReleaseId'
          value: releaseId
        }
        {
          name: 'ModuleProjectId'
          value: moduleProjectId
        }
        {
          name: 'TestCaseDestinationModuleId'
          value: testCaseDestinationModuleId
        }
        {
          name: 'TestRunFields__NonQAUsersID'
          value: testRunFields.NonQAUsersID
        }
        {
          name: 'TestRunFields__QAUsersID'
          value: testRunFields.QAUsersID
        }
        {
          name: 'TestRunFields__StatusID'
          value: testRunFields.StatusID
        }
        {
          name: 'TestRunFields__CreatedByID'
          value: testRunFields.CreatedByID
        }
        {
          name: 'TestCaseFields__StatusID'
          value: testCaseFields.StatusID
        }
        {
          name: 'TestCaseFields__TypeID'
          value: testCaseFields.TypeID
        }
        {
          name: 'TestCaseFields__PriorityID'
          value: testCaseFields.PriorityID
        }
        {
          name: 'TestCaseFields__AssignedToID'
          value: testCaseFields.AssignedToID
        }
        {
          name: 'TestCaseFields__AutomationID'
          value: testCaseFields.AutomationID
        }
        {
          name: 'TestCaseFields__CreatedByID'
          value: testCaseFields.CreatedByID
        }
        {
          name: 'TestCaseFields__NonQaUserID'
          value: testCaseFields.NonQaUserID
        }
        {
          name: 'RequirementsFields__TeamID'
          value: requirementsFields.TeamID
        }
        {
          name: 'TestStepsFields__UATCategoryID'
          value: testStepsFields.UATCategoryID
        }
        {
          name: 'DefectFields__SummaryId'
          value: defectFields.SummaryId
        }
        {
          name: 'DefectFields__DescriptionId'
          value: defectFields.DescriptionId
        }
        {
          name: 'DefectFields__AffectedReleaseBuildId'
          value: defectFields.AffectedReleaseBuildId
        }
        {
          name: 'DefectFields__SeverityId'
          value: defectFields.SeverityId
        }
        {
          name: 'DefectFields__FixedReleaseBuildId'
          value: defectFields.FixedReleaseBuildId
        }
        {
          name: 'DefectFields__PriorityId'
          value: defectFields.PriorityId
        }
        {
          name: 'DefectFields__ModuleId'
          value: defectFields.ModuleId
        }
        {
          name: 'DefectFields__AssignedToId'
          value: defectFields.AssignedToId
        }
        {
          name: 'DefectFields__NonQaUserID'
          value: defectFields.NonQaUserID
        }
        {
          name: 'DefectFields__StatusId'
          value: defectFields.StatusId
        }
        {
          name: 'DefectFields__TypeId'
          value: defectFields.TypeId
        }
        {
          name: 'DefectFields__TargetReleaseBuildId'
          value: defectFields.TargetReleaseBuildId
        }
        {
          name: 'DefectFields__ReasonId'
          value: defectFields.ReasonId
        }
        {
          name: 'DefectFields__CategoryId'
          value: defectFields.CategoryId
        }
        {
          name: 'DefectFields__ApplicationId'
          value: defectFields.ApplicationId
        }
        {
          name: 'DefectFields__CreatedById'
          value: defectFields.CreatedById
        }
        {
          name: 'DefectFields__TeamId'
          value: defectFields.TeamId
        }
        {
		    name:'PdfUrls_AuthorTestCasesPage'
		value: pdfUrls.AuthorTestCasesPage
		}
		{
		name:'PdfUrls_AuthorTestCaseDetailsPage'
		value: pdfUrls.AuthorTestCaseDetailsPage
		}
		{
		name:'PdfUrls_CreateDefectPage'
		value: pdfUrls.CreateDefectPage
		}
		{
		name:'PdfUrls_CreateDefectIndependentCreationPage'
		value: pdfUrls.CreateDefectIndependentCreationPage
		}
		{
		name:'PdfUrls_DefectDetailsPage'
		value: pdfUrls.DefectDetailsPage
		}
		{
		name:'PdfUrls_DefectListPage'
		value: pdfUrls.DefectListPage
		}
		{
		name:'PdfUrls_ExecuteTestCasesPage'
		value: pdfUrls.ExecuteTestCasesPage
		}
		{
		name:'PdfUrls_TestExecutionDetailsPage'
		value: pdfUrls.TestExecutionDetailsPage
		}
		{
		name:'PdfUrls_UpdateDefectPage'
		value: pdfUrls.UpdateDefectPage
		}
    {
		name:'VideoUrls_AuthorTestCasesPage'
		value: videoUrls.AuthorTestCasesPage
		}
{
		name:'VideoUrls_AuthorTestCaseDetailsPage'
		value: videoUrls.AuthorTestCaseDetailsPage
		}
{
		name:'VideoUrls_CreateDefectPage'
		value: videoUrls.CreateDefectPage
		}
{
		name:'VideoUrls_CreateDefectIndependentCreationPage'
		value: videoUrls.CreateDefectIndependentCreationPage
		}
{
		name:'VideoUrls_DefectDetailsPage'
		value: videoUrls.DefectDetailsPage
		}
{
		name:'VideoUrls_DefectListPage'
		value: videoUrls.DefectListPage
		}
{
		name:'VideoUrls_ExecuteTestCasesPage'
		value: videoUrls.ExecuteTestCasesPage
		}
{
		name:'VideoUrls_TestExecutionDetailsPage'
		value: videoUrls.TestExecutionDetailsPage
		}
{
		name:'VideoUrls_UpdateDefectPage'
		value: videoUrls.UpdateDefectPage
		}
    {
		  name: 'ASPNETCORE_ENVIRONMENT'
			value: environment 
		}
 
    ]
  }
}


module keyVault 'modules/keyvaults/keyvault.bicep' = {
  name: 'keyVault${environment}Deployment'
  scope: targetResourceGroup
  params: {
    kvName: kvName
    region: targetResourceGroup.location
    kvEnabledTemplateDeployment: kvEnabledTemplateDeployment
    kvIpRules: []
    kvDefaultAction: 'Allow'
    kvSkuName: kvSKUName
    kvByPass: kvByPass
    kvSoftDeleteRetention: 90
    SubnetResourceIdsForServiceEndpoints: [ network.outputs.subnet1Id ]
    kvAccessPolicies: [
      {
        objectId: webApp.outputs.webAppId
        permissions: { 
          secrets: kvReadWritePerms
        }
        tenantId: tenant().tenantId
      }
      {
        objectId: kvAdminUsersObjectIds[0]
        permissions: { 
          secrets:  kvAdminPerms
         }
        tenantId: tenant().tenantId
      }
      // {
      //   objectId: kvAdminUsersObjectIds[1]
      //   permissions: { 
      //     secrets: kvAdminPerms
      //    }
      //   tenantId: tenant().tenantId
      // }
    ]
  }
  dependsOn:[webApp]
}







