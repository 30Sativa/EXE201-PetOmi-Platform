using System;
using System.Collections.Generic;
using System.Text;

namespace PetOmiPlatform.Infrastructure.Common.Settings
{
    public class GoogleAuthSettings
    {
        /// <summary>The short-lived cookie that carries the Google sign-in from the callback to the API.</summary>
        public const string ExternalCookieScheme = "GoogleExternal";

        public string ClientId { get; set; } = null!;
        public string ClientSecret { get; set; } = null!;
    }
}
