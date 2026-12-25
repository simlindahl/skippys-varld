using System;
using Skippy;
class Test {
 static void Main(){
 var level=new Level();
 level.Configure(new[]{new[]{450d,110d}},new[]{new[]{1000d,85d}},3500,true,1);
 double[] s=null;
 void Step(int dir=1,bool jump=false)=>s=level.Advance(1d/60,dir,jump,false,false);
 void Check(bool ok){if(!ok)throw new Exception(string.Join(",",s));}
 for(int i=0;i<300;i++)Step();
 Check(s[0]<=918 && s[3]==1);
 Step(1,true);
 for(int i=0;i<400;i++)Step();
 Check(s[0]==2160 && s[10]==0 && s[14]==1);
 Step(1,true);Check(s[10]==1);
 for(int i=0;i<180;i++)Step(0);
 Check(s[0]==2760);
 for(int i=0;i<60;i++)Step(-1);
 Check(s[14]==2);
 Step(-1,true);Check(s[10]==2);
 for(int i=0;i<150;i++)Step(0);
 Check(s[0]==2110);
 Console.WriteLine("OK");
 }}
