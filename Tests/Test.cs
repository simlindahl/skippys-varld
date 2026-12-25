using System;
using Skippy;

static class Test
{
    // State shared by the Unity renderer and the fixed-step simulation.
    const int X = 0, Y = 1, Facing = 2, Hearts = 3, Won = 4, Vx = 5, Vy = 6;
    const int Windup = 7, Landing = 8, InAir = 9, Ride = 10, Offered = 14;
    const int Mushroom = 1, Duck = 2;

    static void Check(bool success, string reason)
    {
        if (!success) throw new InvalidOperationException(reason);
    }

    sealed class Game
    {
        readonly Level level = new Level();
        readonly int fps;
        public double[] State { get; }

        public Game(int fps = 60, bool forest = false, bool creek = false)
        {
            this.fps = fps;
            if (forest)
                level.Configure(Level.ForestHearts, Level.ForestLogs, Level.ForestGoal, true, 1);
            else
                level.Configure(Array.Empty<double[]>(), Array.Empty<double[]>(), 4000, creek, 1);
            State = level.Advance(0, 0, false, false, false);
        }

        public void Frame(int direction = 0, bool tap = false, bool hold = false)
        {
            level.Advance(1d / fps, direction, tap, false, tap || hold, State);
            Check(double.IsFinite(State[X]) && double.IsFinite(State[Y]), "Non-finite position");
        }

        public void Run(int frames, int direction, bool hold = false)
        {
            for (int i = 0; i < frames; i++) Frame(direction, hold: hold);
        }

        public void CheckReset()
        {
            level.Advance(0, 0, false, true, false, State);
            Check(State[X] == 225 && State[Y] == 0 && State[Facing] == 1 &&
                  State[Hearts] == 0 && State[Won] == 0 && State[Ride] == 0 &&
                  State[Vx] == 0 && State[Vy] == 0 && State[Offered] == 0,
                  "Restart retained a previous run");
            Run(fps, 0);
            Check(State[X] == 225 && State[Y] == 0, "Restart retained input or momentum");
        }
    }

    static double Jump(bool hold)
    {
        var g = new Game();
        g.Frame(tap: true);
        Check(g.State[Windup] > 0, "No anticipation");
        double highest = 0;
        bool landed = false;
        for (int i = 0; i < 180; i++)
        {
            g.Frame(hold: hold);
            highest = Math.Max(highest, g.State[Y]);
            if (landed) Check(g.State[InAir] == 0, "Held jump repeated on landing");
            if (g.State[Landing] > 0) landed = true;
        }
        Check(landed && g.State[Y] == 0 && g.State[Landing] == 0, "Jump did not settle");
        return highest;
    }

    static void Movement()
    {
        var g = new Game();
        g.Frame(1);
        double initial = g.State[Vx];
        g.Run(60, 1);
        Check(initial > 0 && initial < g.State[Vx], "Running should accelerate");
        double fast = g.State[Vx];
        g.Frame(-1);
        Check(g.State[Vx] > 0 && g.State[Vx] < fast, "Turning must decelerate first");
        g.Run(60, -1);
        Check(g.State[Vx] < 0 && g.State[Facing] == -1, "Could not reverse");
        g.Run(60, 0);
        Check(g.State[Vx] == 0, "Skippy drifts after release");
        Check(Jump(true) > Jump(false), "A longer press must allow a higher jump");
    }

    static void Crossing()
    {
        var g = new Game(creek: true);
        g.Frame(1, tap: true);
        g.Run(600, 1, hold: true);
        Check(g.State[X] == 2160 && g.State[Offered] == Mushroom && g.State[Ride] == 0,
              "Holding jump must not activate the mushroom");
        g.Frame();
        g.Frame(tap: true);
        Check(g.State[Ride] == Mushroom, "A fresh tap must activate the mushroom at rest");
        g.Run(180, 0);
        Check(g.State[X] == 2760 && g.State[Ride] == 0, "Mushroom exit");
        g.Run(120, -1);
        Check(g.State[X] == 2650 && g.State[Ride] == 0 && g.State[Offered] == Duck,
              "Walking must not activate the return trip");
        g.Frame(-1, tap: true);
        Check(g.State[Ride] == Duck, "Duck return tap");
        g.Run(180, 0);
        Check(g.State[X] == 2110 && g.State[Ride] == 0, "Duck return exit");
        g.CheckReset();

        for (int i = 0; i < 600 && g.State[X] < 2050; i++) g.Frame(1);
        g.Frame(1, tap: true);
        g.Run(180, 1);
        Check(g.State[X] == 2350 && g.State[Ride] == 0 && g.State[Offered] == Duck,
              "A regular jump past the mushroom must stop at the creek");
        g.Frame(1, tap: true);
        Check(g.State[Ride] == Duck, "Duck outbound tap");
        g.Run(180, 0);
        Check(g.State[X] == 2750 && g.State[Ride] == 0, "Duck outbound exit");
        g.Run(90, -1);
        g.Frame(-1, tap: true);
        Check(g.State[Ride] == Duck, "Restart test must begin during crossing");
        g.CheckReset();
    }

    static void OneThumb()
    {
        var g = new Game(forest: true);
        g.Run(240, 1);
        Check(g.State[X] < Level.ForestLogs[0][0] && g.State[Hearts] == 1, "Walking should stop before the log");
        g.Run(30, 0);
        g.Frame(tap: true);
        g.Run(120, 0);
        Check(g.State[X] > Level.ForestLogs[0][0] && g.State[Hearts] == 3,
              "Releasing right to tap jump should still clear the first log");
        g.Run(90, -1);
        Check(g.State[Hearts] == 3, "A second pass must not change the score");
    }

    static void FinishForest(int fps)
    {
        var g = new Game(fps, forest: true);
        // Model a beginner. Hold right, pause at each barrier, then tap once.
        int stopped = 0, taps = 0, bounces = 0;
        for (int i = 0; i < fps * 60 && g.State[Won] == 0; i++)
        {
            bool tap = stopped >= fps / 4;
            if (tap) taps++;
            double before = g.State[X];
            int lastRide = (int)g.State[Ride];
            g.Frame(1, tap);
            if (lastRide == 0 && g.State[Ride] != 0)
            {
                Check(tap && g.State[Ride] == Mushroom, "Unexpected automatic interaction");
                bounces++;
            }
            stopped = !tap && g.State[X] == before && g.State[InAir] == 0 ? stopped + 1 : 0;
        }
        string run = $"{fps} Hz, x={g.State[X]:F1}, mask={(int)g.State[Hearts]}, taps={taps}";
        Check(g.State[Won] == 1 && g.State[X] >= Level.ForestGoal, $"Goal unreachable: {run}");
        Check(bounces == 1 && taps == Level.ForestLogs.Length + 1, $"Obstacle progression: {run}");
        Check((int)g.State[Hearts] == (1 << Level.ForestHearts.Length) - 1, $"Missed hearts: {run}");
        g.CheckReset();
        Console.WriteLine($"Passed forest at {run}");
    }

    static void Main()
    {
        Movement();
        OneThumb();
        Crossing();
        foreach (int fps in new[] { 15, 30, 60, 120, 144 }) FinishForest(fps);
        Console.WriteLine("All physics and progression checks passed.");
    }
}
