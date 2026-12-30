namespace PetOmiPlatform.IntegrationTests.Infrastructure;

public sealed record BroadcastMessage(string UserId, string Method, object Payload);
