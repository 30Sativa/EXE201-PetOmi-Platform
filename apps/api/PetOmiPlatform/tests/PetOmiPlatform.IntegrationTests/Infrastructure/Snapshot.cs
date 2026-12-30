using System.Runtime.CompilerServices;

namespace PetOmiPlatform.IntegrationTests.Infrastructure;

/// <summary>
/// Compares text with a committed file. After an intended change, run the tests once with
/// <c>UPDATE_SNAPSHOTS=1</c> and review the file's diff. After a failure the actual text is in
/// <c>*.received.snap</c>, ready for a diff tool.
/// </summary>
public static class Snapshot
{
    public static void Verify(string name, string actual, [CallerFilePath] string callerPath = "")
    {
        var directory = Path.GetFullPath(Path.Combine(Path.GetDirectoryName(callerPath)!, "..", "Snapshots"));
        var path = Path.Combine(directory, name + ".snap");
        actual = Normalize(actual);

        if (Environment.GetEnvironmentVariable("UPDATE_SNAPSHOTS") == "1")
        {
            Directory.CreateDirectory(directory);
            File.WriteAllText(path, actual);
            return;
        }

        Assert.True(File.Exists(path), $"Missing snapshot {path}. Run once with UPDATE_SNAPSHOTS=1.");
        var expected = Normalize(File.ReadAllText(path));
        var received = Path.Combine(directory, name + ".received.snap");
        if (actual == expected)
            File.Delete(received);
        else
            File.WriteAllText(received, actual);
        Assert.Equal(expected, actual);
    }

    private static string Normalize(string text) => text.ReplaceLineEndings("\n").TrimEnd() + "\n";
}
