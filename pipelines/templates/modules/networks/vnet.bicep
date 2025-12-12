@description('VNet name')
param vnetName string = 'vnet-dev-uatnext'

@description('Address prefix')
param vnetAddressPrefix string = '10.200.0.0/16'

@description('Subnet 1 Prefix')
param subnet1Prefix string = '10.200.0.0/24'

@description('Subnet 1 Name')
param subnet1Name string = 'snet-dev-uatnext-1'

@description('Subnet 2 Prefix')
param subnet2Prefix string = '10.200.1.0/24'

@description('Subnet 2 Name')
param subnet2Name string = 'snet-dev-uatnext-2'

@description('Location for all resources.')
param location string = resourceGroup().location

resource vnet 'Microsoft.Network/virtualNetworks@2021-08-01' = {
  name: vnetName
  location: location
  properties: {
    addressSpace: {
      addressPrefixes: [
        vnetAddressPrefix
      ]
    }
    subnets: [
      {
        name: subnet1Name
        properties: {
          addressPrefix: subnet1Prefix
          delegations:[
            {
              name: 'delegation'
              properties:{
                serviceName: 'Microsoft.Web/serverfarms'
              }
            }
          ]
          serviceEndpoints: [
            {
              locations: [
                'india'
              ]
              service: 'Microsoft.KeyVault'
            }
          ]
        }
      }
      {
        name: subnet2Name
        properties: {
          addressPrefix: subnet2Prefix
        }
      }
    ]
  }
}

output subnets array = vnet.properties.subnets

output subnet1Id string = resourceId('Microsoft.Network/VirtualNetworks/subnets', vnetName, subnet1Name)
output subnet2Id string = resourceId('Microsoft.Network/VirtualNetworks/subnets', vnetName, subnet2Name)


