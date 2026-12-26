using Skippy;
using System.Text.Json;

if(args is ["--routes",var routes]) { Routes.Check(routes); return; }
if (args is ["--forest", var input, var output])
{
    ForestRoute.Check(input, output);
    return;
}

const double dt = 1d / 120;
static Level Track(bool forest = false, double gravity = 1)
{
    var game = new Level();
    game.Configure(forest ? [[440,122],[910,301.95],[1820,301.95]] : [],
        forest ? [[910,69],[1820,69],[3350,68],[4020,85],[4610,76],[5270,96]] : [],
        5890, forest, gravity);
    return game;
}

foreach (var scale in new[] {1, .68})
foreach (int hold in new[] {0, 60, 300})
{
    var game = Track(gravity:scale);
    var samples = new List<double[]>();
    for (int i=0; i<500; i++)
    {
        var p = game.Advance(dt, 0, i==0, false, i<hold);
        samples.Add(p);
        if (p[8]>0) break;
    }
    var top = samples.Max(p=>p[1]);
    var near = samples.Count(p=>p[1]>=top-5);
    Console.WriteLine($"g={scale} hold={hold} height={top:F2} near={near} ticks total={samples.Count} glide={samples.Count(p=>p[13]>0)}");
    if (samples[^1][1]!=0 || top<185) throw new Exception("Jump");
}
foreach (int direction in new[]{0,-1})
{
    var game = Track();
    double[] p = [];
    for(int i=0;i<60;i++) p=game.Advance(dt,1,false,false,false);
    double x=p[0];
    int steps=0;
    while(p[5]>0 && steps<120)
    {
        p=game.Advance(dt,direction,false,false,false);
        steps++;
    }
    Console.WriteLine($"direction={direction} ticks={steps} distance={p[0]-x:F2}");
    if(p[5]>0) throw new Exception("Stop");
}
bool baseline = args.Contains("--baseline");
Timing.Check(baseline);

// Place a log just inside the next horizontal step on the downward arc.
foreach (int gap in new[] { 7, 9 })
{
    var free = Track();
    double[] before = [];
    for(int i=0;i<105;i++) before=free.Advance(dt,1,i==0,false,false);
    var level = new Level();
    double height=before[1]+gap;
    level.Configure([], [[before[0]+83,height]], 3000, false, 1);
    double[] p=[];
    for(int i=0;i<=105;i++) p=level.Advance(dt,1,i==0,false,false);
    bool caught = p[1]==height && p[5]>0;
    Console.WriteLine($"lip={gap} caught={caught}");
    if (caught!=(!baseline && gap<=8)) throw new Exception("Corner");
}

// Neither walking nor holding a button activates a ride.
foreach(int kind in new[]{1,2})
{
    var creek = new Level();
    creek.Configure([],[],4000,true,1);
    double[] p=[];
    for(int i=0;i<1150;i++)
    {
        bool jump = kind==2 && i==848;
        p=creek.Advance(dt,1,jump,false,i>=910);
        if(p[10]!=0) throw new Exception("Automatic ride");
    }
    if(p[14]!=kind || creek.Advance(dt,1,true,false,true)[10]!=kind)
        throw new Exception($"Missing ride {kind} at x={p[0]}");
}

// Realistic continuous hold from a jump started before reaching either activation zone.
foreach(int kind in new[]{1,2}) {
    var game=new Level();
    game.Configure([],[[910,69],[1820,69],[3350,68],[4020,85],[4610,76],[5270,96]],5890,true,1);
    int takeoff=kind==1?315:414;
    double[] p=[];
    for (int f=1;f<=620;f++) {
        bool tap=f==114 || f==takeoff || kind==2&&f==324;
        p=game.Advance(1d/60,1,tap,f==1,tap||f>=takeoff);
        if(p[10]!=0) throw new Exception("Jump held from actual launch initiated ride");
    }
    Console.WriteLine($"Hold from f{takeoff} until f620: x={p[0]}, action={p[14]}, ride={p[10]}");
    if (p[14]!=kind) throw new Exception("Wrong destination");
    game.Advance(1d/60,0,false,false,false);
    if(game.Advance(1d/60,0,true,false,true)[10]!=kind) throw new Exception("Release and fresh press failed");
}

// Same inputs for PixiJS before and after tuning. Jump towards the first log, brake and reverse.
if (args.Length>0 && args[0]!="--baseline")
{
    var game=Track(true);
    var trace=new List<double[]>();
    for(int i=0;i<290;i++)
    {
        var p=game.Advance(1d/60, i<174 ? 1 : i<211 ? 0 : -1,i==113,i==0,false);
        trace.Add(p);
        if(i%10==0 || p[8]>.26) Console.WriteLine($"{i}: {p[0]:F1} {p[1]:F1} {p[5]:F1}");
    }
    File.WriteAllText(args[0],JsonSerializer.Serialize(trace));
}
