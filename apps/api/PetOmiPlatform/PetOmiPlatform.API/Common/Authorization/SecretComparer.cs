using System.Security.Cryptography;
using System.Text;

namespace PetOmiPlatform.API.Common.Authorization;

public static class SecretComparer
{
    /// <summary>Compares in constant time, so the response time does not tell how much of a guess was right.</summary>
    public static bool AreEqual(string expected, string? provided) =>
        provided != null && CryptographicOperations.FixedTimeEquals(Encoding.UTF8.GetBytes(expected), Encoding.UTF8.GetBytes(provided));
}
