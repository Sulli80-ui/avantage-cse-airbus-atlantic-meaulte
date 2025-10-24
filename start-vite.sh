#!/bin/bash
cd /app
export NODE_ENV=production
exec yarn vite --host 0.0.0.0 --port 3000 2>&1
