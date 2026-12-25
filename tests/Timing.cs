using Skippy;

static class Timing
{
    const double Tick = 1d / 120;

    static Level Start(bool log)
    {
        var level = new Level();
        level.Configure([], log ? [[440,115]] : [], 3000, false, 1);
        return level;
    }

    static bool AtEdge(int delay)
    {
        var level = Start(true);
        var onLog = false;
        for (int i = 0; i < 240; i++)
        {
            var s = level.Advance(Tick, 1, i == 0, i == 0, false);
            if (s[1] == 115 && s[6] == 0) onLog = true;
            if (!onLog || s[9] == 0) continue;
            for (int j = 0; j < delay; j++)
                level.Advance(Tick, 1, false, false, false);
            // A buffered jump from the grass does not count as a late jump from the log.
            for (int j = 0; j < 60; j++)
            {
                s = level.Advance(Tick, 1, j == 0, false, false);
                if (s[1] == 0) return false;
                if (s[6] > 0) return true;
            }
            throw new Exception("Skippy varken landade eller hoppade.");
        }
        throw new Exception("Skippy nådde aldrig stockens bortre kant.");
    }

    static int LandingTick()
    {
        var level = Start(false);
        for (int i = 1; i <= 240; i++)
            if (level.Advance(Tick, 0, i == 1, i == 1, false)[8] > 0) return i;
        throw new Exception("Skippy landade aldrig.");
    }

    static int NextLaunch(int landing, int early)
    {
        var level = Start(false);
        for (int i = 1; i <= landing + 60; i++)
        {
            // A press is sampled before each step, the landing is seen after it.
            var s = level.Advance(Tick, 0, i == 1 || i == landing - early + 1, i == 1, false);
            if (i > landing && s[6] > 0) return i - landing;
        }
        return -1;
    }

    static void Boundary(string name, Func<int, bool> accepted, int expected)
    {
        int last = -1;
        for (int i = 0; i <= 36; i++)
        {
            if (!accepted(i)) continue;
            if (i != last + 1) throw new Exception($"{name}: lucka före steg {i}.");
            last = i;
        }
        Console.WriteLine($"{name}: ja {last * Tick * 1000:F1} ms, nej {(last + 1) * Tick * 1000:F1} ms");
        if (last != expected) throw new Exception($"{name}: oväntad gräns vid steg {last}.");
    }

    public static void Check(bool baseline = false)
    {
        int land = LandingTick();
        Boundary("Efter kanten", AtEdge, 23);
        Boundary("Före markkontakt", early => NextLaunch(land, early) > 0, baseline ? 21 : 30);
        int wait = NextLaunch(land, 1);
        Console.WriteLine($"Markkontakt till nästa lyft: {wait * Tick * 1000:F1} ms");
        if (wait != (baseline ? 19 : 14)) throw new Exception("Oväntad tid till nästa hopp.");
    }
}
