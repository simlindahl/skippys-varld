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
        const string path="Assets/Fnisskogen.unity";
        if(!EditorSceneManager.SaveScene(scene,path))throw new IOException(path);
        PlayerSettings.productName="Fnisskogen Unity";
        PlayerSettings.WebGL.template="PROJECT:Junie";
        PlayerSettings.WebGL.compressionFormat=WebGLCompressionFormat.Disabled;
        PlayerSettings.WebGL.dataCaching=false;
        var report=BuildPipeline.BuildPlayer(new[]{path},"Web",BuildTarget.WebGL,BuildOptions.None);
        if(report.summary.result!=BuildResult.Succeeded)throw new System.Exception("Web build failed");
        var list=Directory.GetFiles("Web","*",SearchOption.AllDirectories)
            .Select(f=>f.Substring(4).Replace('\\','/')).Where(f=>!f.EndsWith(".gz")&&!f.EndsWith(".br")&&f!="sw.js"&&!f.StartsWith("StreamingAssets/aa/")&&!f.Contains("DoNotShip")).Select(f=>"'./"+f+"'").ToArray();
        File.WriteAllText("Web/sw.js",File.ReadAllText("Assets/Editor/sw.txt")
            .Replace("VERSION_ID",System.Guid.NewGuid().ToString("N")).Replace("FILES_HERE",string.Join(",",list)));
    }
}
