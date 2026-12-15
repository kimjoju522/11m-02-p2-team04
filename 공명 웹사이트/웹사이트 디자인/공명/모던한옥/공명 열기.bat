@echo off
rem ASCII only on purpose: Korean text in this file breaks cmd on Korean Windows.
rem Serves this folder at http://localhost:8751 and opens the site. YouTube clips only play this way. Needs internet.
cd /d "%~dp0"
where python >nul 2>nul
if errorlevel 1 goto nopy
start "Gongmyeong server - close this window to stop" /min python -m http.server 8751 --bind 127.0.0.1
goto open
:nopy
start "Gongmyeong server - close this window to stop" /min powershell -NoProfile -Command "$l=New-Object Net.HttpListener;$l.Prefixes.Add('http://localhost:8751/');$l.Start();while($l.IsListening){$c=$l.GetContext();$p=[Uri]::UnescapeDataString($c.Request.Url.AbsolutePath.TrimStart('/'));$f=Join-Path (Get-Location) $p;if(($p -notmatch '\.\.') -and (Test-Path -LiteralPath $f -PathType Leaf)){$b=[IO.File]::ReadAllBytes($f);if($f -like '*.html'){$c.Response.ContentType='text/html; charset=utf-8'};$c.Response.OutputStream.Write($b,0,$b.Length)}else{$c.Response.StatusCode=404};$c.Response.Close()}"
:open
timeout /t 2 >nul
start "" "http://localhost:8751/%%EA%%B3%%B5%%EB%%AA%%85v103.html"
