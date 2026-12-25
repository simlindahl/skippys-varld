using UnityEngine;
using System.Runtime.InteropServices;
using Skippy;

public class Forest : MonoBehaviour
{
    [DllImport("__Internal")] static extern int ForestInput();
    [DllImport("__Internal")] static extern void ForestStatus(int count,int state);
    readonly Level level = new Level();
    readonly double[][] hearts = {new[]{490d,120d},new[]{995d,263d},new[]{1560d,115d},new[]{2250d,185d},new[]{2490d,346d},new[]{2940d,120d},new[]{3210d,245d}};
    readonly double[][] logs = {new[]{1000d,85d},new[]{3210d,100d}};
    SpriteRenderer bunny, sky, mushroom, duck, water, eyes;
    SpriteRenderer[] tokens;
    Sprite[] frames = new Sprite[36];
    Sprite idle;
    Camera view;
    AudioSource music;
    float phase, clock, cameraX;
    int previous, status=-1, count=-1;

    static Sprite Cut(Texture2D tex,int x,int y,int w,int h) =>
        Sprite.Create(tex,new Rect(x,y,w,h),new Vector2(.5f,0),1,0,SpriteMeshType.FullRect);
    static SpriteRenderer Place(string id,int layer,float x,float y,float width,float height){
        var tex=Resources.Load<Texture2D>(id);
        var r=new GameObject(id).AddComponent<SpriteRenderer>();
        r.sprite=Cut(tex,0,0,tex.width,tex.height);
        r.sortingOrder=layer;
        Set(r,x,y,width,height);
        return r;
    }
    static void Set(SpriteRenderer r,float x,float y,float w,float h){
        r.transform.position=new Vector3(x,y,0);
        r.transform.localScale=new Vector3(w/r.sprite.rect.width,h/r.sprite.rect.height,1);
    }
    void Start(){
        Application.targetFrameRate=60;
        view=gameObject.AddComponent<Camera>();
        view.orthographic=true;
        view.orthographicSize=450;
        gameObject.AddComponent<AudioListener>();
        music=gameObject.AddComponent<AudioSource>();
        music.clip=Resources.Load<AudioClip>("meadow");
        music.volume=.38f; music.loop=true;
        level.Configure(hearts,logs,3640,true,1);
        sky=Place("sky",0,800,-230,1600,900);
        for(int i=0;i<4;i++) Place("hills",1,900+1800*i,-230,1801,600);
        Place("grass",2,1175,-230,2350,292);
        Place("grass",2,4150,-230,3000,292);
        water=Place("water",3,2500,-240,310,241);
        duck=Place("duck",4,2500,-45,122,107);
        mushroom=Place("mushroom",5,2250,-7,171,119);
        foreach(var p in logs)Place("log",5,(float)p[0],-9,184,(float)p[1]+23);
        Place("flag",5,3705,-18,260,300);
        tokens=new SpriteRenderer[hearts.Length];
        for(int i=0;i<tokens.Length;i++)tokens[i]=Place("heart",6,(float)hearts[i][0],0,78,78);
        var atlas=Resources.Load<Texture2D>("stride");
        for(int i=0;i<36;i++)frames[i]=Cut(atlas,i%6*512,(5-i/6)*512,512,512);
        bunny=Place("idle",7,225,0,255,255);
        idle=bunny.sprite;
        eyes=Place("blink",8,0,0,38,39);
        Tick(0,0);
    }
    void Update(){
#if UNITY_WEBGL && !UNITY_EDITOR
        int input=ForestInput();
#else
        int input=(Input.GetKey(KeyCode.LeftArrow)?1:0)|(Input.GetKey(KeyCode.RightArrow)?2:0)|(Input.GetKey(KeyCode.Space)?4:0)|(Input.GetKey(KeyCode.R)?8:0);
#endif
        if((input&16)!=0){music.Pause();previous=input;return;}
        if(!music.isPlaying){music.UnPause();if(!music.isPlaying)music.Play();}
        if(status!=3 || (input&8)!=0)Tick(Time.deltaTime,input);
        previous=input;
    }
    void Tick(float dt,int input){
        clock+=dt;
        bool reset=(input&8)!=0;
        var s=level.Advance(dt,((input>>1)&1)-(input&1),(input&4)!=0&&(previous&4)==0,reset,(input&4)!=0);
        float x=(float)s[0],y=(float)s[1],speed=Mathf.Abs((float)s[5])/260,t=(float)s[11];
        float half=view.aspect*450;
        cameraX=Mathf.Clamp(x-half*.65f,0,Mathf.Max(0,4500-2*half));
        view.transform.position=new Vector3(cameraX+half,220,-10);
        Set(sky,cameraX+half,-230,Mathf.Max(1600,2*half),900);
        int score=0;
        for(int i=0;i<tokens.Length;i++){
            bool taken=((int)s[3]&(1<<i))!=0;
            if(taken)score++;
            tokens[i].enabled=!taken;
            Set(tokens[i],(float)hearts[i][0],(float)hearts[i][1]-39+7*Mathf.Sin(3*clock+i),78,78);
        }
        float bow=s[10]==1?Mathf.SmoothStep(0,1,(t-.21f)/.15f)*Mathf.Exp(-8*Mathf.Max(0,t-.36f))*Mathf.Cos(24*Mathf.Max(0,t-.36f)):0;
        Set(mushroom,2250,-7,171+24*bow,119-49*bow+2*Mathf.Sin(clock*3));
        bool riding=s[10]==2 || (x>2350&&x<2650&&y==0);
        Set(duck,riding?Mathf.Clamp(x,2385,2615):2500+18*Mathf.Sin(clock*1.6f),riding?y-61:-45+4*Mathf.Sin(clock*3),122,107);
        Set(water,2500,-240,310,237+3*Mathf.Sin(clock*3));
        phase=(phase+dt*60*speed)%36;
        bool flying=s[9]>0&&!riding, rest=!flying&&speed<.08f;
        bunny.sprite=rest?idle:frames[flying?Mathf.Clamp(17-(int)(s[6]/180),12,22):(int)phase];
        float squash=s[7]>0?.11f*Mathf.Sin((float)s[7]*42):.1f*Mathf.Sin((float)s[8]*23)*((float)s[8]/.27f);
        float size=rest?255:287, w=size*(1+squash),h=size*(1-squash)+(rest?4*Mathf.Sin(clock*3):0);
        bunny.flipX=s[2]<0;
        Set(bunny,x,y-h*.04f,w,h);
        eyes.enabled=rest&&clock%3.8f>3.69f;
        eyes.flipX=bunny.flipX;
        Set(eyes,x+(float)s[2]*w*.1904f,y+h*.624f,w*.15f,h*.152f);
        int state=s[4]>0?3:(int)s[14];
        if(state!=status||count!=score){
            status=state;count=score;
#if UNITY_WEBGL && !UNITY_EDITOR
            ForestStatus(count,status);
#endif
        }
    }
}
