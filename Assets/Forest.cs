using System.Runtime.InteropServices;
using UnityEngine;
using Skippy;

public class Forest : MonoBehaviour
{
    [DllImport("__Internal")] static extern int ForestInput();
    [DllImport("__Internal")] static extern void ForestStatus(int count, int state);

    const float Finish = (float)Level.ForestGoal;
    const float Celebration = .85f;
    static readonly double[][] HeartLayout = Level.ForestHearts;
    static readonly double[][] LogLayout = Level.ForestLogs;
    readonly Level level = new Level();
    readonly double[] state = new double[15 + LogLayout.Length];
    readonly Sprite[] stride = new Sprite[36];
    readonly SpriteRenderer[] hearts = new SpriteRenderer[HeartLayout.Length];
    readonly SpriteRenderer[] logs = new SpriteRenderer[LogLayout.Length];
    readonly SpriteRenderer[] pollen = new SpriteRenderer[18];
    readonly Spark[] sparks = new Spark[30];

    struct Spark
    {
        public SpriteRenderer sprite;
        public float x, y, vx, vy, age, duration, size;
    }

    Camera view;
    AudioSource music;
    Sprite resting;
    SpriteRenderer bunny, eyes, shadow, sky, mushroom, duck, water, flag;
    Transform farHills, nearHills;
    readonly SpriteRenderer[] skyExtensions = new SpriteRenderer[4];
    float framedAspect;
    float clock, phase, lean, celebration, cameraX, cameraY, pan, lift, look, duckX;
    int previous, mask, lastStatus = -1, nextSpark;
    bool airborne;

    static Sprite Cut(Texture2D tex, int x, int y, int w, int h) =>
        Sprite.Create(tex, new Rect(x,y,w,h), new Vector2(.5f,0), 1, 0, SpriteMeshType.FullRect);

    static Sprite Load(string name)
    {
        var tex = Resources.Load<Texture2D>(name);
        // Edge pixels must not sample the opposite side at fractional render scales.
        tex.wrapMode = TextureWrapMode.Clamp;
        return Cut(tex, 0, 0, tex.width, tex.height);
    }

    static SpriteRenderer Place(Sprite sprite, int layer, float x, float y, float w, float h)
    {
        var r = new GameObject(sprite.texture.name).AddComponent<SpriteRenderer>();
        r.sprite = sprite;
        r.sortingOrder = layer;
        Set(r,x,y,w,h);
        return r;
    }

    static void Set(SpriteRenderer r, float x, float y, float w, float h)
    {
        r.transform.position = new Vector3(x,y,0);
        r.transform.localScale = new Vector3(w/r.sprite.rect.width,h/r.sprite.rect.height,1);
    }

    // One soft brush shared by foot shadows, drifting pollen and little bursts of light.
    static Sprite Brush()
    {
        const int n = 48;
        var tex = new Texture2D(n,n,TextureFormat.RGBA32,false) {
            name = "Pollen", wrapMode = TextureWrapMode.Clamp
        };
        var pixels = new Color32[n*n];
        for (int i = 0; i < pixels.Length; i++)
        {
            float x = (2 * (i%n) + 1f)/n - 1, y = (2 * (i/n) + 1f)/n - 1;
            float a = Mathf.Max(0,1-x*x-y*y);
            pixels[i] = new Color32(255,255,255,(byte)(255*a*a));
        }
        tex.SetPixels32(pixels);
        tex.Apply(false,true);
        return Cut(tex,0,0,n,n);
    }

    void Start()
    {
        Application.targetFrameRate = 60;
        view = gameObject.AddComponent<Camera>();
        view.orthographic = true;
        view.clearFlags = CameraClearFlags.SolidColor;
        view.backgroundColor = new Color(.32f,.42f,.08f);
        gameObject.AddComponent<AudioListener>();
        music = gameObject.AddComponent<AudioSource>();
        music.clip = Resources.Load<AudioClip>("meadow");
        music.volume = .35f;
        music.loop = true;
        level.Configure(HeartLayout, LogLayout, Finish, true, 1);

        var brush = Brush();
        BuildMeadow(brush);
        var atlas = Resources.Load<Texture2D>("stride");
        for (int i = 0; i < stride.Length; i++)
            stride[i] = Cut(atlas, i%6*512, (5-i/6)*512, 512, 512);

        resting = Load("idle");
        shadow = Place(brush,6,0,0,1,1);
        bunny = Place(resting,10,225,0,250,250);
        eyes = Place(Load("blink"),11,0,0,38,39);
        for (int i = 0; i < sparks.Length; i++)
        {
            sparks[i].sprite = Place(brush,12,0,0,1,1);
            sparks[i].sprite.enabled = false;
        }
        Tick(0,8);
    }

    // Reuse a single panoramic texture at two depths. Mirrored ends line up at the seams.
    static Transform Ridge(Sprite sprite, int layer, float width, float baseline, Color tint)
    {
        var group = new GameObject("Ridge").transform;
        for (int i = -1; i < 3; i++)
        {
            var r = Place(sprite,layer,(i+.5f)*width,baseline,width+1,width/6);
            r.flipX = (i&1) != 0;
            r.color = tint;
            r.transform.SetParent(group,false);
        }
        return group;
    }

    void BuildMeadow(Sprite brush)
    {
        sky = Place(Load("sky"),0,800,-230,1600,900);
        // Repeat only the clear left side. The sun appears once, at its native aspect.
        var blue = Cut(sky.sprite.texture,0,0,800,900);
        for (int i = 0; i < skyExtensions.Length; ++i)
        {
            skyExtensions[i] = Place(blue,0,0,0,800,900);
            skyExtensions[i].flipX = i % 2 == 0;
        }
        var hills = Load("hills");
        farHills = Ridge(hills,1,3850,3,new Color(.72f,.96f,1,.49f));
        nearHills = Ridge(hills,2,3050,-72,Color.white);
        for (int i = 0; i < pollen.Length; i++)
            pollen[i] = Place(brush,3,0,0,1,1);

        var grass = Load("grass");
        float tile = 285 * grass.rect.width / grass.rect.height;
        for (int i = -2; i < 3; i++)
        {
            float left = (i < 0 ? 2350 : 2650) + i*tile;
            Place(grass,5,left+tile/2,-235,tile+1,285).flipX = i == 1 || i == -2;
        }
        var flagTexture = Resources.Load<Texture2D>("flag");
        var daisy = Cut(flagTexture,14,12,166,81);
        for (int i = 0; i < 17; i++)
        {
            float x = 56 + 437*i + 70*Mathf.Sin(3.5f*i);
            if (x > 2270 && x < 2720) continue;
            float size = 98 + 36*Mathf.Sin(5*i);
            var bloom = Place(daisy,4,x,9,size,.49f*size);
            bloom.flipX = (i&1) == 1;
            if (i%3 == 0) Place(daisy,4,x+.65f*size,9,.61f*size,.30f*size);
        }
        water = Place(Load("water"),4,2500,-249,840,252);
        duck = Place(Load("duck"),7,2500,-45,122,107);
        mushroom = Place(Load("mushroom"),7,2250,-7,171,119);
        var log = Load("log");
        for (int i = 0; i < logs.Length; i++)
            logs[i] = Place(log,7,(float)LogLayout[i][0],-12,186,100);
        flag = Place(Cut(flagTexture,0,0,460,530),7,Finish+116,-16,291,335);

        var heart = Load("heart");
        for (int i = 0; i < hearts.Length; i++)
            hearts[i] = Place(heart,8,(float)HeartLayout[i][0],0,81,81);
    }

    void Update()
    {
#if UNITY_WEBGL && !UNITY_EDITOR
        int input = ForestInput();
#else
        int input = (Input.GetKey(KeyCode.LeftArrow)?1:0) | (Input.GetKey(KeyCode.RightArrow)?2:0)
            | (Input.GetKey(KeyCode.Space)?4:0) | (Input.GetKeyDown(KeyCode.R)?8:0);
#endif
        if ((input&16) != 0)
        {
            // The browser toolbar can change the viewport even while the game is still.
            if (!Mathf.Approximately(view.aspect,framedAspect))
                Follow((float)state[0],(float)state[1],(float)state[5],0,true);
            if (music.isPlaying) music.Pause();
            previous = input;
            return;
        }
        if (!music.isPlaying)
        {
            music.UnPause();
            if (!music.isPlaying) music.Play();
        }
        if (lastStatus != 3 || (input&8) != 0) Tick(Mathf.Min(Time.deltaTime,.1f),input);
        previous = input;
    }

    void Tick(float dt, int input)
    {
        bool reset = (input&8) != 0;
        if (reset)
        {
            clock = phase = lean = celebration = pan = lift = look = 0;
            duckX = 2500;
            mask = 0;
            airborne = false;
            for (int i = 0; i < sparks.Length; i++) sparks[i].sprite.enabled = false;
        }
        clock += dt;
        bool held = (input&4) != 0;
        int direction = ((input>>1)&1) - (input&1);
        bool celebrating = celebration > 0;
        level.Advance(dt,celebrating ? 0 : direction, !celebrating && held && (previous&4)==0,
            reset, !celebrating && held, state);

        float x = (float)state[0], y = (float)state[1];
        float velocity = (float)state[5];
        if (state[4] > 0 || celebrating)
        {
            if (!celebrating) Burst(Finish+47,254,21,true);
            celebration += dt;
        }
        Follow(x,y,velocity,dt,reset);
        DrawProps(x,y,dt);
        DrawSkippy(x,y,velocity,dt);
        int score = DrawHearts();
        AnimateSparks(dt);

        int status = celebration >= Celebration ? 3 : (int)state[14];
        if (status != lastStatus || mask != (int)state[3])
        {
            lastStatus = status;
            mask = (int)state[3];
#if UNITY_WEBGL && !UNITY_EDITOR
            ForestStatus(score,status);
#endif
        }
    }

    void Follow(float x, float y, float vx, float dt, bool snap)
    {
        // Keep the horizon stable on small hops and expose the landing area on long leaps.
        if (!Mathf.Approximately(view.aspect,framedAspect))
        {
            framedAspect = view.aspect;
            pan = lift = 0;
            snap = true;
        }
        float radius = Mathf.Clamp(720 / framedAspect,415,456);
        float half = radius*view.aspect;
        view.orthographicSize = radius;
        float intent = state[10] == 0 ? Mathf.Clamp(vx/260,-1,1) : (float)state[2];
        look = Mathf.Lerp(look,intent,1-Mathf.Exp(-3.8f*dt));
        float targetX = Mathf.Clamp(x+half*.27f*look,half-120,Mathf.Max(half-120,Finish+half*.04f));
        float targetY = radius-221 + .34f*Mathf.Max(0,y-131);
        cameraX = snap ? targetX : Mathf.SmoothDamp(cameraX,targetX,ref pan,.22f,1000,dt);
        cameraY = snap ? targetY : Mathf.SmoothDamp(cameraY,targetY,ref lift,.33f,420,dt);
        view.transform.position = new Vector3(cameraX,cameraY,-10);
        float height = radius*2+2;
        float width = height * sky.sprite.rect.width / sky.sprite.rect.height;
        float right = cameraX+half+1;
        float bottom = cameraY-height*.5f;
        Set(sky,right-width*.5f,bottom,width,height);
        for (int i = 0; i < skyExtensions.Length; ++i)
        {
            var strip = skyExtensions[i];
            float edge = right-width-i*width*.5f;
            strip.enabled = edge > cameraX-half-1;
            if (strip.enabled) Set(strip,edge-width*.25f,bottom,width*.5f+1,height);
        }
        farHills.position = new Vector3(.90f*cameraX-1450,0,0);
        nearHills.position = new Vector3(.66f*cameraX-300,0,0);
        for (int i = 0; i < pollen.Length; i++)
        {
            float u = clock*.84f + i*2.39f;
            float px = Mathf.Repeat(i*278.1f + 12*clock - cameraX*.56f,2*half+60);
            float py = 63 + Mathf.Repeat(i*157f,397) + 28*Mathf.Sin(u);
            float size = 9+4*Mathf.Cos(u);
            Set(pollen[i],cameraX-half-30+px,py,size,size);
            pollen[i].color = new Color(1,1,.77f,.56f+.30f*Mathf.Cos(2*u));
        }
    }

    void DrawProps(float x, float y, float dt)
    {
        for (int i = 0; i < logs.Length; i++)
            Set(logs[i],(float)LogLayout[i][0],-13,186,((float)state[15+i]+13)*1.46f);

        float t = (float)state[11];
        float release = Mathf.Max(0,t-.36f);
        float compression = state[10] == 1
            ? Mathf.SmoothStep(0,1,(t-.21f)/.15f)*Mathf.Exp(-8*release)*Mathf.Cos(24*release)
            : 0;
        float pulse = state[14]==1 ? 4*Mathf.Sin(clock*7) : 1.6f*Mathf.Sin(clock*3);
        Set(mushroom,2250,-7,171+25*compression,128-49*compression+pulse);
        bool riding = state[10]==2;
        float bob = Mathf.Sin(3*clock);
        float duckTarget = state[14]==2 ? (x<2500 ? 2395 : 2605) : 2500+18*Mathf.Sin(clock*1.6f);
        duckX = riding ? Mathf.Clamp(x,2385,2615) : Mathf.Lerp(duckX,duckTarget,1-Mathf.Exp(-5*dt));
        duck.flipX = riding ? state[2]<0 : x>2500;
        float bobHeight = riding && x >= 2385 && x <= 2615 ? y-63 : -54+5*bob;
        Set(duck,duckX,bobHeight,122,107);
        duck.transform.rotation = Quaternion.Euler(0,0,3*bob);
        Set(water,2500,-249,840,252+3*bob);
        flag.transform.rotation = Quaternion.Euler(0,0,1.3f*Mathf.Sin(clock*2.7f));
    }

    void DrawSkippy(float x, float y, float vx, float dt)
    {
        float speed = Mathf.Clamp01(Mathf.Abs(vx)/260);
        float vy = (float)state[6];
        float facing = (float)state[2];
        bool riding = state[10]==2;
        bool onDuck = riding && x >= 2385 && x <= 2615;
        bool flying = state[9]!=0 && !onDuck;
        bool restingNow = !flying && speed < .06f;
        if (airborne && !flying && !riding) Burst(x,y+5,6,false);
        airborne = flying;
        if (restingNow) phase = 27;
        else if (!flying) phase = Mathf.Repeat(phase+dt*56*speed,36);

        float ground = 0;
        for (int i = 0; i < logs.Length; i++)
            if (Mathf.Abs(x-(float)LogLayout[i][0])<82) ground = (float)state[15+i];
        float proximity = 1-Mathf.Clamp01((y-ground)/320);
        Set(shadow,x,ground-14,108+68*proximity,29);
        shadow.color = new Color(.18f,.09f,.18f,riding ? 0 : .12f+.40f*proximity);

        int jumpPose = Mathf.Clamp(Mathf.RoundToInt(17-vy/145),11,23);
        bunny.sprite = restingNow ? resting : stride[flying ? jumpPose : (int)phase];
        float prep = Mathf.Clamp01((float)state[7]/.075f);
        float touchdown = Mathf.Clamp01((float)state[8]/.27f);
        float squash = .12f*Mathf.Sin(Mathf.PI*prep) + .13f*touchdown*Mathf.Sin(7*(1-touchdown));
        if (flying) squash -= .06f*Mathf.Clamp01(Mathf.Abs(vy)/650);
        float breath = restingNow ? .013f*Mathf.Sin(clock*3.2f) : 0;
        float tilt = -facing*(flying ? Mathf.Clamp(-vy*.009f,-6,7) : speed*3.5f);
        lean = Mathf.Lerp(lean,tilt,1-Mathf.Exp(-12*dt));
        float size = restingNow ? 246 : 282;
        float w = size*(1+squash-.5f*breath), h = size*(1-squash+breath);
        if (celebration > 0 && !flying)
            y += 66*Mathf.Sin(Mathf.PI*Mathf.Clamp01((celebration-.17f)/.54f));
        float foot = restingNow ? .041f : .111f;
        bunny.flipX = facing<0;
        bunny.transform.rotation = Quaternion.Euler(0,0,lean);
        Set(bunny,x,y-foot*h,w,h);

        eyes.enabled = restingNow && clock%4.6f > 4.47f;
        if (eyes.enabled)
        {
            eyes.flipX = bunny.flipX;
            Vector3 offset = bunny.transform.rotation * new Vector3(facing*w*.1904f,h*.664f,0);
            Set(eyes,x+offset.x,y-foot*h+offset.y,w*.15f,h*.152f);
            eyes.transform.rotation = bunny.transform.rotation;
        }
    }

    int DrawHearts()
    {
        int count = 0;
        for (int i = 0; i < hearts.Length; i++)
        {
            int bit = 1<<i;
            bool taken = ((int)state[3]&bit) != 0;
            float x = (float)HeartLayout[i][0], y = (float)HeartLayout[i][1];
            if (taken && (mask&bit)==0) Burst(x,y,10,true);
            hearts[i].enabled = !taken;
            if (taken) { count++; continue; }
            float pulse = Mathf.Sin(3*clock+i);
            float size = 85 + 4*pulse;
            Set(hearts[i],x,y-.5f*size+8*pulse,size,size);
            hearts[i].transform.rotation = Quaternion.Euler(0,0,5*pulse);
        }
        return count;
    }

    void Burst(float x, float y, int count, bool bright)
    {
        for (int i = 0; i < count; i++)
        {
            ref Spark p = ref sparks[nextSpark];
            nextSpark = (nextSpark+1)%sparks.Length;
            float angle = 2*Mathf.PI*i/count;
            p.age = 0;
            p.duration = bright ? .62f : .28f;
            p.x = x;
            p.y = y;
            p.vx = Mathf.Cos(angle)*(bright ? 176 : 235);
            p.vy = bright ? 108+Mathf.Sin(angle)*172 : 52+Mathf.Abs(Mathf.Sin(angle))*56;
            p.size = bright ? 24 + i%3*8 : 33;
            p.sprite.enabled = true;
            p.sprite.color = bright ? (i%2==0 ? new Color(1,.41f,.59f) : new Color(1,1,.67f))
                : new Color(1,.95f,.71f,.55f);
        }
    }

    void AnimateSparks(float dt)
    {
        for (int i = 0; i < sparks.Length; i++)
        {
            ref Spark p = ref sparks[i];
            if (!p.sprite.enabled) continue;
            p.age += dt;
            if (p.age >= p.duration) { p.sprite.enabled = false; continue; }
            float size = p.size*(1-p.age/p.duration);
            float y = p.y + p.age*(p.vy-192*p.age);
            Set(p.sprite,p.x+p.vx*p.age,y-size*.5f,size,size);
        }
    }
}
