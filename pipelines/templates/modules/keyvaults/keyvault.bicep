// Common Parameters
//*****************************************************************************************************
@description('(Require) The Azure region into which the resources should be deployed.')
param region string

//*****************************************************************************************************

// Key Vault Require Parameters
//*****************************************************************************************************
@description('(Required) The application name. Eight (8) characters maximum')
@maxLength(24)
param kvName string
//*****************************************************************************************************

// Key Vault Optional Parameters
//*****************************************************************************************************
@description('(Optional) Mode that indicates if the vault should recover or not')
@allowed([
  'default'
  'recover'
])
param kvCreateMode string = 'default'

@description('(Optional) Property to specify whether AVM are permitted to retrieve certificates stored as secrets')
param kvEnabledDeployment bool = false

@description('(Optional) Property to specify whether Azure Disk Encryption is permitted to retrieve secrets from the vault and unwrap keys')
param kvEnabledEncryption bool = false

@description('(Optional) Property to specify whether Azure Resource Manager is permitted to retrieve secrets from the key vault.')
param kvEnabledTemplateDeployment bool = false

// @description('(Optional) Property specifying whether protection against purge is enabled for this vault') // Bicep doesn't allow purge protection to be set as false.
// param kvEnablePurgeProtection bool = false

@description('(Optional) Provisioning state of the vault')
@allowed([
  'RegisteringDns'
  'Succeeded'
])
param kvProvisioningState string = 'RegisteringDns'

@description('(Optional) SoftDelete data retention days. It accepts >=7 and <=90.')
@allowed([ 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25
  26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46
  47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67
  68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90 ])
param kvSoftDeleteRetention int = 7

@description('(Optional) 	The ARM resource id of the virtual network subnet.')
param SubnetResourceIdsForServiceEndpoints array = []

// Network Rule Set Param
//*****************************************************************************************************
@description('(Optional) Tells what traffic can bypass network rules')
@allowed([
  'AzureServices'
  'None'
])
param kvByPass string = 'None'

@description('(Optional) The default action when no rule from ipRules and from virtualNetworkRules match')
@allowed([
  'Allow'
  'Deny'
])
param kvDefaultAction string = 'Deny'

// Ip Rule
//*****************************************************************************************************

@description('(Required) IPrules array')
param kvIpRules array = []

// Virtual Network Rule
//*****************************************************************************************************
@description('(Optional) Create firewall rule before the virtual network has vnet service endpoint enabled.')
param kvIgnoreMissingVnetServiceEndpoint bool = false

// Sku
//*****************************************************************************************************
@description('(Optional) SKU name to specify whether the key vault is a standard vault or a premium vault')
@allowed([
  'standard'
  'premium'
])
param kvSkuName string = 'standard'
//*****************************************************************************************************

@description('The access policies for the key vault')
param kvAccessPolicies array

// Predefined Key Vault Variables
//*****************************************************************************************************
var kvEnableRbacAuthorization = false
var kvEnableSoftDelete = true
//*****************************************************************************************************

// Key Vault Resource Creation
//*****************************************************************************************************
resource keyVault 'Microsoft.KeyVault/vaults@2023-02-01' = {
  name: kvName
  location: region
  properties: {
    createMode: kvCreateMode
    enabledForDeployment: kvEnabledDeployment
    enabledForDiskEncryption: kvEnabledEncryption
    enabledForTemplateDeployment: kvEnabledTemplateDeployment
    // enablePurgeProtection: kvEnablePurgeProtection
    enableRbacAuthorization: kvEnableRbacAuthorization
    enableSoftDelete: kvEnableSoftDelete
    networkAcls: {
      bypass: kvByPass
      defaultAction: kvDefaultAction
      ipRules: kvIpRules
      virtualNetworkRules: [for (kvVirtualNewtworkSubnetId, i) in SubnetResourceIdsForServiceEndpoints: (!empty(SubnetResourceIdsForServiceEndpoints)) ? {
        id: kvVirtualNewtworkSubnetId
        ignoreMissingVnetServiceEndpoint: kvIgnoreMissingVnetServiceEndpoint
      } : {}]
    }
    provisioningState: kvProvisioningState
    publicNetworkAccess: (empty(SubnetResourceIdsForServiceEndpoints)) ? 'Disabled' : 'Enabled'
    sku: {
      name: kvSkuName
      family: 'A'
    }
    softDeleteRetentionInDays: kvSoftDeleteRetention
    tenantId: subscription().tenantId
    accessPolicies: kvAccessPolicies
  }
}

//*****************************************************************************************************

// Outputs Key Vault
//*****************************************************************************************************
output keyVault string = keyVault.id
output keyVaultName string = keyVault.name
//*****************************************************************************************************
