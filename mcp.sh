#!/bin/bash

claude mcp add sonarqube \
  --env SONARQUBE_TOKEN=435f18c2ab5d7b51b7a258c4fcc6d9ec320373e6 \
  --env SONARQUBE_ORG=acsigen \
  -- docker run -i --rm -e SONARQUBE_TOKEN -e SONARQUBE_ORG mcp/sonarqube
