$ErrorActionPreference='Stop'
$root='F:\CHAPCHITRA-Local'
$node='F:\CHAPCHITRA-tooling-20261128\node-v22.23.2-win-x64\node.exe'
$entry="$root\tools\launch-website.mjs"
$chrome='C:\Program Files\Google\Chrome\Application\chrome.exe'
foreach($p in @($node,$entry,$chrome)){if(!(Test-Path -LiteralPath $p)){throw "Missing $p"}}
$desktop=[Environment]::GetFolderPath('Desktop')
$name='CHAPCHITRA '+[char]0x2014+' Local Website.lnk'
$target=Join-Path $desktop $name
$ws=New-Object -ComObject WScript.Shell
$link=$ws.CreateShortcut($target)
$link.TargetPath=$node
$link.Arguments='"'+$entry+'"'
$link.WorkingDirectory=$root
$link.Description='Open the verified published CHAPCHITRA local website in Google Chrome'
$link.IconLocation="$chrome,0"
$link.WindowStyle=1
$link.Save()
$check=$ws.CreateShortcut($target)
if($check.TargetPath -ne $node -or $check.Arguments -ne ('"'+$entry+'"') -or $check.WorkingDirectory -ne $root){throw 'Shortcut readback failed'}
$old=Join-Path $desktop 'start.cmd - Shortcut.lnk'
if(Test-Path -LiteralPath $old){$o=$ws.CreateShortcut($old);if($o.TargetPath -eq "$root\start.cmd"){Copy-Item -LiteralPath $old -Destination "$root\tools\old-desktop-start.cmd.lnk" -Force;Remove-Item -LiteralPath $old}}
Write-Output "INSTALLED $target"
