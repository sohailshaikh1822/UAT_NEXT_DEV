@description('Name of the function app')
param webAppName string = 'uatnext-dev'

@description('Function App Location')
param webAppLocation string = 'eastus'

@description('AppService Plan Id')
param webAppServerFarmId string

@description('App Settings Linux FX Version')
param linuxFXVersion string = 'DOTNETCORE|7.0'

param appSettings array

@description('VNET Name')
param vnetName string = 'vnet-dev-uatnext'

@description('Full Subnet ID')
param subnetId string


resource webApp 'Microsoft.Web/sites@2022-09-01' = {
  name: webAppName
  location: webAppLocation
  identity: {
    type: 'SystemAssigned'
  }
  properties: {
    clientAffinityEnabled: true
    clientCertEnabled: false
    enabled: true 
    httpsOnly: true
    reserved: true
    scmSiteAlsoStopped: false
    serverFarmId: webAppServerFarmId
    publicNetworkAccess: 'Enabled'
    siteConfig: {
      linuxFxVersion: linuxFXVersion
      loadBalancing: 'LeastRequests'
      minTlsVersion: '1.2'
      vnetName: vnetName
      appSettings: appSettings
    }
    virtualNetworkSubnetId: subnetId
  }
}

output webAppId string = webApp.identity.principalId
