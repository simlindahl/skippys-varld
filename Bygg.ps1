param([string]$Unity = "$env:ProgramFiles\Unity\Hub\Editor\6000.0.40f1\Editor\Unity.exe")
$ErrorActionPreference = 'Stop'
if (!(Test-Path $Unity)) {throw 'Ange -Unity med sökvägen till Unity.exe med Web Build Support.'}
$build = Start-Process -FilePath $Unity -ArgumentList "-batchmode -quit -projectPath `"$PSScriptRoot`" -buildTarget WebGL -executeMethod ForestBuild.Build -logFile `"$PSScriptRoot\build.log`"" -PassThru -Wait
if ($build.ExitCode -ne 0 -or !(Test-Path "$PSScriptRoot\Web\sw.js")) {throw 'Se build.log'}
Compress-Archive -Path "$PSScriptRoot\Web\*" -DestinationPath "$PSScriptRoot\Fnisskogen-Web.zip" -Force
