' DarDerDor Studio (dulu LEBIHFIT Studio) launcher: nyalain server diam-diam (tanpa jendela terminal) kalau belum jalan, lalu buka web-nya.
Set sh = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
dir = fso.GetParentFolderName(WScript.ScriptFullName)
' Utama: server di NAS (Docker). Kalau NAS nggak bisa dihubungi, cadangan: server lokal di PC ini.
url = "http://192.168.1.12:4321"

Function Hidup()
  On Error Resume Next
  Set h = CreateObject("MSXML2.ServerXMLHTTP.6.0")
  h.setTimeouts 1500, 1500, 1500, 1500
  h.open "GET", url & "/api/jobs", False
  h.send
  Hidup = (Err.Number = 0 And h.status = 200)
End Function

If Not Hidup() Then url = "http://localhost:4321"
If Not Hidup() Then
  sh.CurrentDirectory = dir
  sh.Run "cmd /c node server.js > server.log 2>&1", 0, False
  For i = 1 To 40
    WScript.Sleep 250
    If Hidup() Then Exit For
  Next
End If

chrome = sh.ExpandEnvironmentStrings("%ProgramFiles%") & "\Google\Chrome\Application\chrome.exe"
If fso.FileExists(chrome) Then
  sh.Run """" & chrome & """ --app=" & url & " --window-size=640,1000", 1, False
Else
  sh.Run url, 1, False
End If
