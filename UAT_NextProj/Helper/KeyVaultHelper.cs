using Azure.Identity;
using Azure.Security.KeyVault.Secrets;

namespace UAT_NextProj.Helper
{
    public class KeyVaultHelper
    {
        public static string getFromKeyVault(string kvName, string kvSecretName)
        {
            try
            {
                var kvUri = string.Format("https://{0}.vault.azure.net", kvName);
#if DEBUG
                var credential = new InteractiveBrowserCredential();
#else
                var credential = new DefaultAzureCredential();
#endif
                var client = new SecretClient(new Uri(kvUri), credential);
                var kvValue = client.GetSecret(kvSecretName).Value.Value;
                return kvValue;
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }
    //}
    }
}
