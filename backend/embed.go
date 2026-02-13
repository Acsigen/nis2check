package nis2check

import "embed"

//go:embed all:dist
var StaticFiles embed.FS

//go:embed data/audit.json
var TemplateData []byte
