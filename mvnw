#!/bin/sh
# ----------------------------------------------------------------------------
# Licensed to the Apache Software Foundation (ASF) under one
# or more contributor license agreements.  See the NOTICE file
# distributed with this work for additional information
# regarding copyright ownership.  The ASF licenses this file
# to you under the Apache License, Version 2.0 (the
# "License"); you may not use this file except in compliance
# with the License.  You may obtain a copy of the License at
#
#    http://www.apache.org/licenses/LICENSE-2.0
#
# Unless required by applicable law or agreed to in writing,
# software distributed under the License is distributed on an
# "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
# KIND, either express or implied.  See the License for the
# specific language governing permissions and limitations
# under the License.
# ----------------------------------------------------------------------------

# ----------------------------------------------------------------------------
# Maven Wrapper Bootstrapping Script
# ----------------------------------------------------------------------------

# Resolve the directory this script resides in
cd "`dirname \"$0\"`" >/dev/null 2>&1
WRAPPER_DIR="`pwd -P`"

# MAVEN_HOME / M2_HOME take precedence
if [ -n "$MAVEN_HOME" ]; then
  exec "$MAVEN_HOME/bin/mvn" "$@"
elif [ -n "$M2_HOME" ]; then
  exec "$M2_HOME/bin/mvn" "$@"
elif [ -x /usr/share/maven/bin/mvn ]; then
  exec /usr/share/maven/bin/mvn "$@"
elif [ -x /usr/bin/mvn ]; then
  exec /usr/bin/mvn "$@"
else
  echo "ERROR: No system Maven installation found and Maven Wrapper cannot download." >&2
  echo "Install Maven or set MAVEN_HOME/M2_HOME." >&2
  exit 1
fi
