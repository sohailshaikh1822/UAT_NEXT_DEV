param appServicePlanName string = 'uatnext-dev'

param appServicePlanSKUName string = 'B1'

param appServicePlanSKUTier string = 'Basic'

param appServicePlanSKUSize string = 'B1'

param appServicePlanSKUFamily string = 'B'

param appServicePlanSKUCapacity int = 1

param appServicePlanKind string = 'linux'

param appServicePlanReserved bool = true

param location string = resourceGroup().location

resource appServicePlan 'Microsoft.Web/serverfarms@2021-03-01' = {
  name: appServicePlanName
  location: location
  sku: {
    name: appServicePlanSKUName
    tier: appServicePlanSKUTier
    size: appServicePlanSKUSize
    family: appServicePlanSKUFamily
    capacity: appServicePlanSKUCapacity
  }
  kind: appServicePlanKind
  properties: {
    reserved: appServicePlanReserved
  }
}

output planId string = appServicePlan.id
