@description('Name of the resource group')
param resourceGroupName string

targetScope = 'subscription'

resource resourceGroup 'Microsoft.Resources/resourceGroups@2021-04-01' existing = {
  name: resourceGroupName 
}

output name string = resourceGroup.name
output location string = resourceGroup.location
