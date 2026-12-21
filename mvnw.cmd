@REM ----------------------------------------------------------------------------
@REM Licensed to the Apache Software Foundation (ASF) under one
@REM or more contributor license agreements.  See the NOTICE file
@REM distributed with this work for additional information
@REM regarding copyright ownership.  The ASF licenses this file
@REM to you under the Apache License, Version 2.0 (the
@REM "License"); you may not use this file except in compliance
@REM with the License.  You may obtain a copy of the License at
@REM
@REM    http://www.apache.org/licenses/LICENSE-2.0
@REM
@REM Unless required by applicable law or agreed to in writing,
@REM software distributed under the License is distributed on an
@REM "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
@REM KIND, either express or implied.  See the License for the
@REM specific language governing permissions and limitations
@REM under the License.
@REM ----------------------------------------------------------------------------

@REM ----------------------------------------------------------------------------
@REM Maven Wrapper Bootstrapping Script for Windows
@REM ----------------------------------------------------------------------------

@setlocal enableextensions enabledelayedexpansion

cd /d "%~dp0"
set WRAPPER_DIR=%cd%

if not "%MAVEN_HOME%"=="" (
  "%MAVEN_HOME%\bin\mvn" %*
  goto :eof
)
if not "%M2_HOME%"=="" (
  "%M2_HOME%\bin\mvn" %*
  goto :eof
)
if exist "%ProgramFiles%\Apache\maven\bin\mvn.cmd" (
  "%ProgramFiles%\Apache\maven\bin\mvn.cmd" %*
  goto :eof
)
if exist "C:\ProgramData\maven\bin\mvn.cmd" (
  "C:\ProgramData\maven\bin\mvn.cmd" %*
  goto :eof
)

echo ERROR: No system Maven installation found and Maven Wrapper cannot download. >&2
echo Install Maven or set MAVEN_HOME/M2_HOME. >&2
exit /b 1
