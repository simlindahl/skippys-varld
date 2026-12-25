using System;
using System.Linq;
namespace Skippy {

public sealed class Level
{
    // World positions in logical pixels, heights relative to the grass.
    double[][] Hearts = Array.Empty<double[]>(), Obstacles = Array.Empty<double[]>();
    double[] Logs = Array.Empty<double>(), Heights = Array.Empty<double>();
    double elapsed;
    void MovePlatforms()
    {
        for(int i=0;i<Obstacles.Length;i++)
        {
            var p=Obstacles[i];
            Heights[i]=p.Length<4 ? p[1] : p[1]+p[2]*(1-Math.Cos(elapsed*(2*Math.PI)/p[3]+i*1.7))*.5;
        }
    }
    double goal, edge, gravity;
    bool stream;
    public void Configure(double[][] hearts, double[][] logsWithHeight, double finish, bool creek, double gravityScale)
    {
        Hearts=hearts;
        Obstacles=logsWithHeight;
        Logs=Obstacles.Select(p=>p[0]).ToArray();
        Heights=new double[Obstacles.Length];
        elapsed=0;
        MovePlatforms();
        goal=finish;
        edge=finish+110;
        stream=creek;
        gravity=gravityScale;
    }
    const double Step = 1d / 120, TopSpeed = 260;
    double x = 225, y, vx, vy, buffer, carry, assist, anticipation, landing;
    double acceleration=1300, braking=1450, fall=1920, drag=400, glideLimit=175;
    double grace;
    bool gliding, sustaining;
    public void Tune(double accel, double brake, double descent, double airDrag, double glide)
    {
        acceleration=Math.Clamp(accel,850,2050);
        braking=Math.Clamp(brake,1050,2500);
        fall=Math.Clamp(descent,1550,2250);
        drag=Math.Clamp(airDrag,240,650);
        glideLimit=Math.Clamp(glide,130,260);
    }
    double timer, origin;
    int ride; // 1 springboard, 2 duck
    int mask, facing = 1;

    double Floor(double at)
    {
        for(int i=0;i<Logs.Length;i++)
            if(Math.Abs(Logs[i]-at)<82) return Heights[i];
        return 0;
    }

    // Only a new jump press at rest on the ground can start a crossing.
    int AvailableRide(int direction)
    {
        if (!stream || ride != 0 || y != 0 || anticipation > 0) return 0;
        int intent = direction == 0 ? facing : direction;
        if (intent > 0 && x is >= 2080 and <= 2290) return 1;
        if (x is > 2350 and < 2650 || intent > 0 && x is > 2290 and <= 2350 ||
            intent < 0 && x is >= 2650 and <= 2730) return 2;
        return 0;
    }

    public double[] Advance(double dt, int direction, bool jump, bool reset, bool held)
    {
        if (reset)
        {
            elapsed=0; MovePlatforms();
            grace=0; gliding=sustaining=false; x = 225; timer = ride = 0;
            y = vx = vy = buffer = carry = assist = anticipation = landing = mask = 0;
            facing = 1;
        }
        int action = AvailableRide(direction);
        if (jump && action != 0)
        {
            if (direction != 0) facing = direction;
            Begin(action);
        }
        else if (jump && ride == 0 && anticipation == 0) buffer = .25;
        carry += Math.Clamp(dt, 0, .1);
        while (carry >= Step)
        {
            carry -= Step;
            bool standing=ride==0 && vy==0 && y==Floor(x);
            elapsed+=Step;
            MovePlatforms();
            if(standing) y=Floor(x);
            if (ride == 0) Update(direction,held);
            else Cross();
            Collect();
        }
        return new double[] {x, y, facing, mask, x >= goal ? 1 : 0, vx, vy, anticipation, landing, y > Floor(x) || ride!=0 ? 1 : 0, ride, timer, origin, gliding ? 1 : 0, AvailableRide(direction)}.Concat(Heights).ToArray();
    }

    void Update(int direction,bool held)
    {
        bool grounded = y == Floor(x);
        if (direction != 0) assist = 0;
        if(grounded) grace=.2; else grace=Math.Max(0,grace-Step);
        if (buffer > 0 && grace > 0 && landing < .2 && anticipation==0)
        {
            anticipation = grounded ? .075 : Step;
            buffer = 0;
        }
        buffer = Math.Max(0, buffer-Step);
        landing = Math.Max(0, landing-Step);
        if (anticipation > 0)
        {
            anticipation = Math.Max(0, anticipation-Step);
            if (anticipation == 0)
            {
                grace=0; sustaining=held;
                vy = 810*Math.Sqrt(gravity);
                if (y == 0 && Logs.Any(l => (l-x)*facing is > 0 and < 165))
                    assist = 1.06;
            }
        }
        var move = direction != 0 ? direction : assist > 0 ? facing : 0;
        assist = Math.Max(0, assist-Step);
        // Friction is stronger on grass. Reversing always passes through zero.
        double rate = move == 0 ? (grounded ? braking : drag)
            : vx*move < 0 ? (grounded ? 2400 : 1300)
            : grounded ? acceleration : assist > 0 ? 1650 : 940;
        vx += Math.Clamp(move*TopSpeed-vx,-rate*Step,rate*Step);
        if (Math.Abs(vx)>5) facing = Math.Sign(vx);
        double next = Math.Clamp(x+vx*Step,125,edge);
        if (stream && grounded && vy <= 0)
        {
            if (x <= 2160 && next > 2160) next = 2160;
            if (x <= 2350 && next > 2350) next = 2350;
            if (x >= 2650 && next < 2650) next = 2650;
            if (x is > 2350 and < 2650) next = x;
        }
        if (Floor(next)>y || next==x) vx=0;
        else x=next;
        var floor = Floor(x);
        // A tap still clears the tallest obstacle. Holding extends ascent and catches the descent.
        if(!held) sustaining=false;
        gliding=held && vy<=0 && !grounded && anticipation==0;
        if(gliding)
            vy += Math.Clamp(-glideLimit*Math.Sqrt(gravity)-vy,-900*Step,2400*Step);
        else
            vy -= (vy>0 ? (sustaining ? 1370 : 1690) : fall)*Step*gravity;
        y += vy*Step;
        if (y <= floor)
        {
            if (vy < -100) landing = .27;
            gliding=false;
            y = floor;
            vy = 0;
        }
    }

    void Begin(int kind)
    {
        grace=0; gliding=sustaining=false; ride = kind;
        origin = x;
        timer = buffer = assist = anticipation = landing = vx = 0;
        vy = 0;
    }

    static double Ease(double t) => t*t*(3-2*t);
    void Cross()
    {
        timer += Step;
        buffer = 0;
        if (ride == 1)
        {
            if (timer < .36)
            {
                double t = timer/.36;
                x = origin+(2250-origin)*Ease(t);
                if (timer <= Step*1.1) startHeight=y;
                y = startHeight*(1-t)+66*t+47*Math.Sin(t*Math.PI);
                vy = 400*Math.Cos(Math.PI*t);
                return;
            }
            double u = Math.Min(1,(timer-.36)/1.34);
            x = 2250+510*u;
            y = 66*(1-u)+900*u*(1-u);
            vy = (834-1800*u)/1.34;
            if (u < 1) return;
        }
        else
        {
            double u = Math.Min(1,timer/1.82);
            double t = Math.Clamp((u-.17)/.83,0,1);
            x = origin+((facing==1?2750:2110)-origin)*Ease(t);
            y = u<.17 ? -39*Math.Sin(Math.PI*u/.17) : 33*Math.Sin(t*Math.PI);
            vy = 0;
            if (u < 1) return;
        }
        ride = 0;
        timer = y = vy = 0;
        landing = .27;
    }
    double startHeight;
    void Collect()
    {
        for (int i=0;i<Hearts.Length;i++)
            if (Math.Abs(x-Hearts[i][0])<112 && Math.Abs(y+115-Hearts[i][1])<142)
                mask |= 1 << i;
    }
}
}
