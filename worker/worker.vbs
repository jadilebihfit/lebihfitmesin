' Nyalain pekerja video LEBIHFIT diam-diam (tanpa jendela). Dipanggil dari shortcut Startup.
Set sh = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
sh.CurrentDirectory = fso.GetParentFolderName(WScript.ScriptFullName)
sh.Run "cmd /c node worker.js", 0, False
