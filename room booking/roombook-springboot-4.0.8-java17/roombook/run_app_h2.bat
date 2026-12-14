@echo off
setlocal
pushd "%~dp0"

echo =========================================================
echo   Starting RoomBook Combined App (H2 In-Memory Profile)
echo   Frontend ^& Backend running on http://localhost:8081
echo =========================================================

set "JAVA_HOME=C:\Users\aruj\Downloads\jdk-25_windows-x64_bin\jdk-25.0.3"
set "MAVEN_CMD=C:\Users\aruj\.maven\maven-3.10.3\bin\mvn.cmd"
set "PATH=%JAVA_HOME%\bin;%PATH%"

"%MAVEN_CMD%" spring-boot:run "-Dspring-boot.run.profiles=h2"
popd
endlocal
pause
