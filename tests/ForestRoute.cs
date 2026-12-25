using Skippy;
using System.Text.Json;

static class ForestRoute
{
    // Plans are exported by design(0..3) in scene.js; do not duplicate the map here.
    sealed record Plan(double[][] Items, double[][] Stars, double[][] Obstacles, double Goal,
        bool Stream, double Gravity, bool Boss, double Arena);

    public static void Check(string input, string outputDirectory)
    {
        var plans = JsonSerializer.Deserialize<Plan[]>(File.ReadAllText(input),
            new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
        if (plans?.Length != 4) throw new Exception("Expected four forest stages");
        Directory.CreateDirectory(outputDirectory);
        for (int i = 0; i < plans.Length; i++)
        {
            Play(plans[i], Path.Combine(outputDirectory, $"level6{i}.json"), false);
            if (!plans[i].Boss) Play(plans[i], Path.Combine(outputDirectory, $"high6{i}.json"), true);
        }
    }

    static void Play(Plan plan, string output, bool high)
    {
        var game = new Level();
        game.Configure(plan.Items, plan.Obstacles, plan.Goal, plan.Stream, plan.Gravity);
        var trace = new List<double[]>();
        var stars = new bool[plan.Stars.Length];
        var state = game.Advance(0, 1, false, true, false);
        int stop = 0, taps = 0, crossings = 0, idle = 0, hold = 0;
        for (int frame = 1; frame <= 4500; frame++)
        {
            double x = state[0];
            if (stop == 0 && (plan.Boss ? x >= plan.Arena + 575 : state[4] != 0))
            {
                stop = frame;
                Console.WriteLine($"{Path.GetFileName(output)}: frame {frame-1}, x={x:F1}, taps={taps}, rides={crossings}, stars={stars.Count(s => s)}");
            }

            // Hold right and tap at a nearby log or crossing. Only the bonus route follows stars.
            bool logAhead = plan.Obstacles.Any(p => p[0] - x is > 0 and <= 205);
            bool bonusJump = high && state[1] > 0 && plan.Stars
                .Where((_, j) => !stars[j]).Any(p => p[0] - x is > 0 and < 200);
            // Boss hit detection belongs to PixiJS. Leave 12 s for playback in the actual scene.
            bool tap = stop == 0
                ? state[9] == 0 && state[7] == 0 && state[8] <= .24 && (state[14] != 0 || logAhead || bonusJump)
                : plan.Boss && (frame - stop) % 90 == 20;
            if (tap) taps++;
            if (tap && bonusJump) hold = 38;
            var next = game.Advance(1d / 60, stop == 0 ? 1 : 0, tap, false, tap || hold > 0);
            if (hold > 0) hold--;
            if (state[10] == 0 && next[10] != 0)
            {
                if (!tap || state[14] != next[10]) throw new Exception("Unexpected ride");
                crossings++;
            }
            // Same pickup bounds as normal stars in scene.js.
            for (int j = 0; j < plan.Stars.Length; j++)
            {
                var star = plan.Stars[j];
                if (Math.Abs(next[0] - star[0]) < 105 && Math.Abs(next[1] + 120 - star[1]) < 104)
                    stars[j] = true;
            }
            idle = next[0] == x && stop == 0 ? idle + 1 : 0;
            if (idle > 180) throw new Exception($"Stuck in {output}, x={x:F1}");
            trace.Add(next);
            state = next;
            if (stop != 0 && frame - stop + 1 >= (plan.Boss ? 720 : 90)) break;
        }
        if (stop == 0 || crossings != (plan.Stream ? 1 : 0))
            throw new Exception($"Incomplete route: {output}");
        if (high && stars.Count(s => s) != 3)
            throw new Exception($"Missing optional star: {output}");
        File.WriteAllText(output, JsonSerializer.Serialize(trace));
    }
}
