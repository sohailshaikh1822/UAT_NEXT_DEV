using Azure.Identity;

namespace UAT_NextProj.Helper
{
    public class CredentialHelper
    {

#if DEBUG
        private static InteractiveBrowserCredential _cred = null;

#endif

#if DEBUG
        public static InteractiveBrowserCredential Credentials
        {
            get
            {
                if (_cred == null)
                    _cred = new InteractiveBrowserCredential();

                return _cred;
            }
        }

#else
        public static DefaultAzureCredential Credentials
        { 
            get 
            { 
                return new DefaultAzureCredential(true);
            } 
        }

#endif


    }
}
