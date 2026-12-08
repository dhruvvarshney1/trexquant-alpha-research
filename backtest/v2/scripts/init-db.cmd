@echo off
REM Creates / updates the PostgreSQL schema using Drizzle (idempotent).
cd /d %~dp0\..
call npx drizzle-kit push
