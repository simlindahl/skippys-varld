using System;

namespace Skippy
{
    // All distances are logical pixels, measured from the top of the grass.
    public sealed class Level
    {
        public const double ForestGoal = 6400;
        // First a single step, then two ways over the brook, a pair and a high step.
        public static double[][] ForestLogs => new[]
        {
            new[] {1000d, 76d}, new[] {3210d, 92d}, new[] {4140d, 96d},
            new[] {4680d, 112d}, new[] {5730d, 132d}
        };
        public static double[][] ForestHearts => new[]
        {
            new[] {490d, 135d}, new[] {1000d, 272d}, new[] {2490d, 245d},
            new[] {3210d, 288d}, new[] {4140d, 292d}, new[] {4680d, 308d},
            new[] {5730d, 328d}
        };

        const double Step = 1d / 120, TopSpeed = 260;
        const double HalfLog = 82, SpringStop = 2160, NearBank = 2350, FarBank = 2650;
        const double Windup = .075, Settle = .27;
        double[][] hearts = Array.Empty<double[]>(), logs = Array.Empty<double[]>();
        double[] heights = Array.Empty<double>();
        double elapsed, carry, goal, gravity = 1;
        double x = 225, y, vx, vy, buffer, grace, anticipation, landing;
        double acceleration = 1300, braking = 1450, fall = 1920, drag = 400, glideLimit = 175;
        double timer, origin;
        int ride, mask, facing = 1, stepAssist;
        bool stream, gliding, sustaining;

        public void Configure(double[][] hearts, double[][] logsWithHeight, double finish, bool creek, double gravityScale)
        {
            this.hearts = hearts;
            logs = logsWithHeight;
            heights = new double[logs.Length];
            goal = finish;
            stream = creek;
            gravity = gravityScale;
            Reset();
        }

        public void Tune(double accel, double brake, double descent, double airDrag, double glide)
        {
            acceleration = Math.Clamp(accel, 850, 2050);
            braking = Math.Clamp(brake, 1050, 2500);
            fall = Math.Clamp(descent, 1550, 2250);
            drag = Math.Clamp(airDrag, 240, 650);
            glideLimit = Math.Clamp(glide, 130, 260);
        }

        void Reset()
        {
            elapsed = carry = y = vx = vy = buffer = grace = anticipation = landing = timer = origin = 0;
            ride = mask = stepAssist = 0;
            gliding = sustaining = false;
            x = 225;
            facing = 1;
            MovePlatforms();
        }

        void MovePlatforms()
        {
            for (int i = 0; i < logs.Length; i++)
            {
                var log = logs[i];
                heights[i] = log.Length < 4 ? log[1]
                    : log[1] + log[2] * (1 - Math.Cos(elapsed * (2 * Math.PI) / log[3] + i * 1.7)) * .5;
            }
        }

        double Floor(double at)
        {
            for (int i = 0; i < logs.Length; i++)
                if (Math.Abs(logs[i][0] - at) < HalfLog) return heights[i];
            return 0;
        }

        // A button edge on solid ground is required. Held and buffered jumps never start rides.
        int AvailableRide(int direction)
        {
            if (!stream || ride != 0 || y != 0 || vy != 0 || anticipation > 0) return 0;
            int intent = direction == 0 ? facing : direction;
            if (intent > 0 && x >= 2080 && x <= 2290) return 1;
            if (intent > 0 && x > 2290 && x <= NearBank) return 2;
            if (intent < 0 && x >= FarBank && x <= 2730) return 2;
            return 0;
        }

        public double[] Advance(double dt, int direction, bool jump, bool reset, bool held)
        {
            var state = new double[15 + logs.Length];
            Advance(dt, direction, jump, reset, held, state);
            return state;
        }

        // The renderer reuses a single buffer. The simulation always runs at 120 Hz.
        public void Advance(double dt, int direction, bool jump, bool reset, bool held, double[] state)
        {
            if (reset) Reset();
            direction = Math.Sign(direction);
            if (jump && ride == 0 && anticipation == 0)
            {
                int action = AvailableRide(direction);
                if (action == 0) buffer = .22;
                else
                {
                    if (direction != 0) facing = direction;
                    ride = action;
                    origin = x;
                    timer = buffer = grace = landing = vx = vy = 0;
                    stepAssist = 0;
                    gliding = sustaining = false;
                }
            }

            carry += Math.Clamp(dt, 0, .1);
            while (carry + 1e-10 >= Step)
            {
                carry -= Step;
                bool standing = ride == 0 && vy == 0 && y == Floor(x);
                elapsed += Step;
                MovePlatforms();
                if (standing) y = Floor(x);
                if (ride == 0) Move(direction, held, standing);
                else Cross();
                Collect();
            }

            state[0] = x;
            state[1] = y;
            state[2] = facing;
            state[3] = mask;
            state[4] = x >= goal ? 1 : 0;
            state[5] = vx;
            state[6] = vy;
            state[7] = anticipation;
            state[8] = landing;
            state[9] = y > Floor(x) || ride != 0 ? 1 : 0;
            state[10] = ride;
            state[11] = timer;
            state[12] = origin;
            state[13] = gliding ? 1 : 0;
            state[14] = AvailableRide(direction);
            Array.Copy(heights, 0, state, 15, heights.Length);
        }

        void Move(int direction, bool held, bool grounded)
        {
            grace = grounded ? .16 : Math.Max(0, grace - Step);
            landing = Math.Max(0, landing - Step);
            if (buffer > 0 && grace > 0 && landing <= .21)
            {
                anticipation = grounded ? Windup : Step;
                buffer = 0;
            }
            buffer = Math.Max(0, buffer - Step);
            if (anticipation > 0)
            {
                anticipation = Math.Max(0, anticipation - Step);
                if (anticipation < 1e-9)
                {
                    anticipation = grace = landing = 0;
                    sustaining = held;
                    vy = 810 * Math.Sqrt(gravity);
                    // A small nudge only on a deliberate jump at a blocked log.
                    // This lets a child release the direction button to tap jump.
                    if (y == 0 && direction == 0 && Floor(x + facing * 8) > 0)
                        stepAssist = facing;
                }
            }

            // End the nudge above the log's center. Holding jump must not auto-run.
            if (direction != 0 || (stepAssist != 0 && Floor(x - HalfLog * stepAssist) > 0))
                stepAssist = 0;
            int move = direction == 0 ? stepAssist : direction;
            double rate = move == 0 ? (grounded ? braking : drag)
                : vx * move < 0 ? (grounded ? 2250 : 1550)
                : grounded ? acceleration : stepAssist != 0 ? 1650 : 1050;
            vx += Math.Clamp(move * TopSpeed - vx, -rate * Step, rate * Step);
            if (Math.Abs(vx) > 5) facing = Math.Sign(vx);
            double next = Math.Clamp(x + vx * Step, 125, goal + 110);
            if (stream)
            {
                if (grounded && vy <= 0 && x <= SpringStop) next = Math.Min(next, SpringStop);
                // Only a chosen ride can enter the water, even on a long glide.
                if (x <= NearBank) next = Math.Min(next, NearBank);
                if (x >= FarBank) next = Math.Max(next, FarBank);
            }
            if (Floor(next) > y || next == x) vx = 0;
            else x = next;

            double floor = Floor(x);
            if (!held) sustaining = false;
            gliding = held && vy <= 0 && !grounded && anticipation == 0;
            if (gliding)
                vy += Math.Clamp(-glideLimit * Math.Sqrt(gravity) - vy, -900 * Step, 2400 * Step);
            else
                vy -= (vy > 0 ? (sustaining ? 1370 : 1690) : fall) * Step * gravity;
            y += vy * Step;
            if (y <= floor)
            {
                if (vy < -100) landing = Settle;
                gliding = false;
                stepAssist = 0;
                y = floor;
                vy = 0;
            }
        }

        static double Ease(double t) => t * t * (3 - 2 * t);

        void Cross()
        {
            timer += Step;
            if (ride == 1)
            {
                // Step onto the cap, compress it, then trace a single arc over the brook.
                if (timer < .36)
                {
                    double t = timer / .36;
                    x = origin + (2250 - origin) * Ease(t);
                    y = 66 * t + 47 * Math.Sin(Math.PI * t);
                    vy = (66 + 47 * Math.PI * Math.Cos(Math.PI * t)) / .36;
                    return;
                }
                double u = Math.Min(1, (timer - .36) / 1.34);
                x = 2250 + 510 * Ease(u);
                y = 66 * (1 - u) + 900 * u * (1 - u);
                vy = (834 - 1800 * u) / 1.34;
                if (u < 1) return;
            }
            else
            {
                // Hop aboard, bob across, then hop off in the chosen direction.
                double u = Math.Min(1, timer / 1.82);
                double first = facing > 0 ? 2385 : 2615;
                double last = facing > 0 ? 2615 : 2385;
                double end = facing > 0 ? 2750 : 2110;
                if (u < .23)
                {
                    double t = u / .23;
                    x = origin + (first - origin) * Ease(t);
                    y = 86 * Math.Sin(Math.PI * t);
                }
                else if (u < .72)
                {
                    double t = (u - .23) / .49;
                    x = first + (last - first) * Ease(t);
                    y = 12 * (1 - Math.Cos(2 * Math.PI * t));
                }
                else
                {
                    double t = (u - .72) / .28;
                    x = last + (end - last) * Ease(t);
                    y = 105 * Math.Sin(Math.PI * t);
                }
                if (u < 1) return;
                x = end;
            }
            ride = 0;
            timer = y = vy = 0;
            landing = Settle;
        }

        void Collect()
        {
            for (int i = 0; i < hearts.Length; i++)
                if (Math.Abs(x - hearts[i][0]) < 105 && Math.Abs(y + 115 - hearts[i][1]) < 134)
                    mask |= 1 << i;
        }
    }
}
