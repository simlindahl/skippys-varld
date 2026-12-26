using Skippy;
using System.Text.Json;

static class Routes
{
    record Plan(double[][] Obstacles, double[][] Items, double Goal, bool Stream, double Gravity, bool Boss, double Arena);

    static bool Valid(double[][] obstacles) => obstacles.Zip(obstacles.Skip(1)).All(pair=>pair.Second[0]-pair.First[0]>=164-1e-6);
    public static void Check(string input)
    {
        if (!Valid([[0],[164]]) || Valid([[0],[160]])) throw new Exception("Spacing check");
        var cases=JsonSerializer.Deserialize<Dictionary<string,Plan[]>>(File.ReadAllText(input),
            new JsonSerializerOptions {PropertyNameCaseInsensitive=true});
        foreach(var (variant,plans) in cases)
        foreach(int lap in new[]{0,1,2})
        {
            int variety=0, jumps=0, failed=0, distance=0, slow=0;
            foreach(int i in Enumerable.Range(lap*24,24)){
                var p=plans[i];
                if(!Valid(p.Obstacles)||p.Items.Length>31)throw new Exception($"Invalid {i}");
                distance+=(int)p.Goal-225;
                var codes=p.Obstacles.Zip(p.Obstacles.Skip(1),(a,b)=>
                    (gap:b[0]-a[0]<200?0:b[0]-a[0]<400?1:2,kind:b.Length>2?3:b[1]<100?0:b[1]<135?1:2)).ToArray();
                variety+=codes.Zip(codes.Skip(1)).Distinct().Count();
                foreach(int range in Environment.GetEnvironmentVariable("SKIPPY_HOLDOUT")=="1"?new[]{161}:new[]{125,148,185}){
                    var game=new Level();
                    game.Configure(p.Items,p.Obstacles,p.Goal,p.Stream,p.Gravity);
                    var s=game.Advance(0,1,false,true,false);
                    int last=-100,stall=0;
                    for(int frame=0;frame<2400;frame++){
                        bool tap=s[9]==0 && s[7]==0 && s[10]==0 && frame-last>=16 &&
                            (s[14]>0||p.Obstacles.Any(o=>o[0]-s[0]>81&&o[0]-s[0]<range));
                        if(tap){last=frame;if(range==148||range==161)jumps++;}
                        double prev=s[0];
                        s=game.Advance(1d/30,1,tap,false,tap);
                        stall=s[0]-prev<.1?stall+1:0;
                        if(stall==30)slow++;
                        if(s[0]>=(p.Boss?p.Arena:p.Goal))break;
                        if(frame==2399){failed++;Console.WriteLine($"blocked {i} {range} {s[0]}");}
                    }
                }
            }
            Console.WriteLine($"{variant} lap {lap+1}: px {distance}, patterns {variety}, jumps {jumps}, stalls {slow}, failures {failed}");
            if(failed!=0)throw new Exception("Unreachable route");
        }
    }
}
