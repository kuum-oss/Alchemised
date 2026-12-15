using System;
using System.ComponentModel;
using System.Diagnostics;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Security.Cryptography;
using System.Text.RegularExpressions;
using System.Windows.Forms;

[assembly: AssemblyProduct("Alchemised")]
[assembly: AssemblyDescription("Unofficial fan game by kuum-oss")]
[assembly: AssemblyTitle("Alchemised — Под железным небом")]
[assembly: AssemblyVersion("0.12.2.0")]
[assembly: AssemblyFileVersion("0.12.2.0")]

internal static class WindowsPlayer
{
    // The only payload is the static game. No server, registry entries or admin rights.
    private static readonly Regex AssetName =
        new Regex(@"\Aassets/web/[A-Za-z0-9_-]+\.webp\z", RegexOptions.CultureInvariant);

    private static bool EqualContents(string path, byte[] expected)
    {
        if (!File.Exists(path) || new FileInfo(path).Length != expected.Length) return false;
        using (var sha = SHA256.Create())
        using (var file = File.OpenRead(path))
            return Convert.ToBase64String(sha.ComputeHash(file)) ==
                   Convert.ToBase64String(sha.ComputeHash(expected));
    }

    private static string PrepareGame(string root)
    {
        Directory.CreateDirectory(Path.Combine(root, "assets", "web"));
        var page = Path.Combine(root, "index.html");
        using (var payload = Assembly.GetExecutingAssembly().GetManifestResourceStream("Game.zip"))
        using (var zip = new ZipArchive(payload, ZipArchiveMode.Read))
        {
            if (zip.GetEntry("index.html") == null || zip.GetEntry("assets/web/ferron.webp") == null)
                throw new InvalidDataException("The embedded game is incomplete.");
            foreach (var item in zip.Entries)
            {
                if (item.FullName != "index.html" && !AssetName.IsMatch(item.FullName))
                    throw new InvalidDataException("Unexpected game asset.");
                var path = Path.Combine(root, item.FullName.Replace('/', Path.DirectorySeparatorChar));
                using (var input = item.Open())
                using (var buffer = new MemoryStream())
                {
                    input.CopyTo(buffer);
                    var data = buffer.ToArray();
                    if (data.Length == 0) throw new InvalidDataException(item.FullName);
                    if (EqualContents(path, data)) continue;
                    File.WriteAllBytes(path, data);
                    if (!EqualContents(path, data)) throw new IOException(item.FullName);
                }
            }
        }
        return page;
    }

    private static void Play(string page)
    {
        var url = new Uri(page).AbsoluteUri;
        foreach (var location in new[] { Environment.SpecialFolder.ProgramFilesX86,
                    Environment.SpecialFolder.ProgramFiles, Environment.SpecialFolder.LocalApplicationData })
        {
            var folder = Environment.GetFolderPath(location);
            if (String.IsNullOrEmpty(folder)) continue;
            var edge = Path.Combine(folder, @"Microsoft\Edge\Application\msedge.exe");
            if (!File.Exists(edge)) continue;
            try
            {
                Process.Start(new ProcessStartInfo(edge, "--app=\"" + url + "\"") { UseShellExecute = false });
                return;
            }
            catch (Win32Exception) { /* Fall back to the user's HTML handler. */ }
        }
        Process.Start(new ProcessStartInfo(url) { UseShellExecute = true });
    }

    [STAThread]
    private static int Main(string[] args)
    {
        bool verify = args.Length == 1 && args[0] == "--verify";
        try
        {
            if (verify)
            {
                string temp = Path.Combine(Path.GetTempPath(), "Alchemised QA " + Guid.NewGuid().ToString("N"));
                try
                {
                    string page = PrepareGame(temp);
                    File.WriteAllText(page, "repair-test");
                    PrepareGame(temp);
                    if (!File.ReadAllText(page).Contains("ALCHEMISED")) return 2;
                }
                finally { if (Directory.Exists(temp)) Directory.Delete(temp, true); }
                return 0;
            }
            var root = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "kuum-oss", "Alchemised", "0.12.2");
            Play(PrepareGame(root));
            return 0;
        }
        catch (Exception ex)
        {
            if (verify) Console.Error.WriteLine(ex);
            else MessageBox.Show("Не удалось открыть игру.\n" + ex.Message,
                "Alchemised", MessageBoxButtons.OK, MessageBoxIcon.Error);
            return 1;
        }
    }
}
