$ErrorActionPreference = 'Stop'
$name = 'CHAPCHITRA-Local-Review'
$root = 'F:\CHAPCHITRA-Local'
$exe = 'F:\CHAPCHITRA-tooling-20261128\node-v22.23.2-win-x64\node.exe'
$t = Get-ScheduledTask -TaskName $name
if ($t.Actions.Count -ne 1 -or $t.Actions[0].Execute -ne $exe -or $t.Actions[0].Arguments -ne "$root\tools\recovery.mjs watch") { throw 'Refusing to modify mismatched task' }
$settings = New-ScheduledTaskSettingsSet -MultipleInstances IgnoreNew -ExecutionTimeLimit ([TimeSpan]::Zero) -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable
$triggers = @($t.Triggers)
if (-not ($triggers | Where-Object { $_.CimClass.CimClassName -eq 'MSFT_TaskLogonTrigger' })) {
  $triggers += New-ScheduledTaskTrigger -AtLogOn -User ([Security.Principal.WindowsIdentity]::GetCurrent().User.Value)
}
$action = New-ScheduledTaskAction -Execute $exe -Argument "$root\tools\recovery.mjs watch" -WorkingDirectory $root
Set-ScheduledTask -TaskName $name -Settings $settings -Trigger $triggers -Action $action -ErrorAction Stop | Out-Null
$v = Get-ScheduledTask -TaskName $name
[pscustomobject]@{Task=$v.TaskName;State=[string]$v.State;MultipleInstances=[string]$v.Settings.MultipleInstances;ExecutionTimeLimit=$v.Settings.ExecutionTimeLimit;StartWhenAvailable=$v.Settings.StartWhenAvailable;RunLevel=[string]$v.Principal.RunLevel;LogonType=[string]$v.Principal.LogonType;Triggers=@($v.Triggers | ForEach-Object { [pscustomobject]@{Type=$_.CimClass.CimClassName;Interval=$_.Repetition.Interval;Enabled=$_.Enabled} });WorkingDirectory=$v.Actions[0].WorkingDirectory} | ConvertTo-Json -Depth 4
