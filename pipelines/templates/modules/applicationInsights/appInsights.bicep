// param workspaceName string
// param location string = resourceGroup().location

// @allowed([
//   'CapacityReservation'
//   'Free'
//   'LACluster'
//   'PerGB2018'
//   'PerNode'
//   'Premium'
//   'Standalone'
//   'Standard'
// ])
// // Defaulting to Free tier
// param skuName string = 'Free'
// // Free tier can have max. 7 days retention policy
// var retentionInDays = skuName == 'Free' ? 7 : 30
// // Create Anlytics Logs Workspaces
// resource workspace 'Microsoft.OperationalInsights/workspaces@2021-06-01' = {
//   name: workspaceName
//   location: location
//   properties: {
//     retentionInDays: retentionInDays
//     sku: {
//       name: skuName
//     }
//   }
// }

// output id string = workspace.id
// output name string = workspace.name

// param appInsightsName string = replace(resourceGroup().name, 'rg-', 'appi-')
// param workspacesName string = replace(resourceGroup().name, 'rg-', 'la-')


// // create workspaces resource
// module workspaces './workspaces.bicep' = {
//   name: 'deploy-module-workspaces'
//   params: {
//     workspaceName: workspacesName
//     location: location
//     skuName: 'Free'
//   }
// }

// // create application insights resource
// resource appinsights 'Microsoft.Insights/components@2020-02-02' = {
//   name: appInsightsName
//   location: location
//   kind: 'web'
//   properties: {
//     Application_Type: 'web'
//     // by referencing outputs of workspaces deployment
//     // we ensure that it get created before this resource.
//     WorkspaceResourceId: workspaces.outputs.id
//   }
// }


