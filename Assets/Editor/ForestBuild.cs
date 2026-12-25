using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEditor.Build.Reporting;
using UnityEngine;
using System.IO;
using System.Linq;

public static class ForestBuild {
    [MenuItem("Skippy/Build Fnisskogen Web")]
    public static void Build(){
        if(!Application.isBatchMode && !EditorSceneManager.SaveCurrentModifiedScenesIfUserWantsTo())return;
        Prepare();
        var report=BuildPipeline.BuildPlayer(new[]{ScenePath},"Web",BuildTarget.WebGL,BuildOptions.None);
        if(report.summary.result!=BuildResult.Succeeded)throw new System.Exception("Web build failed");
    }

    const string ScenePath="Assets/Fnisskogen.unity";

    // Unity Build Automation pre-export entry point.
    public static void Prepare(){
        foreach(var file in Directory.GetFiles("Assets/Resources","*.png")){
            var tex=(TextureImporter)AssetImporter.GetAtPath(file.Replace('\\','/'));
            tex.maxTextureSize=4096;
            tex.npotScale=TextureImporterNPOTScale.None;
            tex.mipmapEnabled=false;
            tex.alphaIsTransparency=true;
            tex.textureCompression=TextureImporterCompression.Uncompressed;
            tex.SaveAndReimport();
        }
        var scene=EditorSceneManager.NewScene(NewSceneSetup.EmptyScene,NewSceneMode.Single);
        new GameObject("Fnisskogen").AddComponent<Forest>();
        const string path=ScenePath;
        if(!EditorSceneManager.SaveScene(scene,path))throw new IOException(path);
        PlayerSettings.productName="Fnisskogen Unity";
        PlayerSettings.WebGL.template="PROJECT:Junie";
        PlayerSettings.WebGL.compressionFormat=WebGLCompressionFormat.Disabled;
        PlayerSettings.WebGL.dataCaching=false;
        EditorBuildSettings.scenes=new[]{new EditorBuildSettingsScene(path,true)};
        AssetDatabase.SaveAssets();
    }

    [UnityEditor.Callbacks.PostProcessBuild(999)]
    public static void WriteWorker(BuildTarget target,string output){
        if(target!=BuildTarget.WebGL)return;
        output=Path.GetFullPath(output);
        var list=Directory.GetFiles(output,"*",SearchOption.AllDirectories)
            .Select(f=>Path.GetRelativePath(output,f).Replace('\\','/')).Where(f=>!f.EndsWith(".gz")&&!f.EndsWith(".br")&&f!="sw.js"&&!f.StartsWith("StreamingAssets/aa/")&&!f.Contains("DoNotShip")).Select(f=>"'./"+f+"'").ToArray();
        File.WriteAllText(Path.Combine(output,"sw.js"),File.ReadAllText("Assets/Editor/sw.txt")
            .Replace("VERSION_ID",System.Guid.NewGuid().ToString("N")).Replace("FILES_HERE",string.Join(",",list)));
    }
}
