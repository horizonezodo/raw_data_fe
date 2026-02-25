@echo off
title EPAS Host - Run App
chcp 65001 >nul
cls

:: Set color: Light Aqua text on Black background
color 0A

:: -------- EPAS ASCII Banner --------
echo.
echo  ███████╗██████╗  █████╗ ███████╗
echo  ██╔════╝██╔══██╗██╔══██╗██╔════╝
echo  █████╗  ██████╔╝███████║███████╗
echo  ██╔══╝  ██╔═══╝ ██╔══██║╚════██║
echo  ███████╗██║     ██║  ██║███████║
echo  ╚══════╝╚═╝     ╚═╝  ╚═╝╚══════╝
echo.

:: -------- Project Info --------
echo 🚀 Welcome to EPAS Host Application
echo 📌 This is the host app of the EPAS project
echo 👤 Author : Le Cong Hoan
echo ✉  Contact Team: hoanvipboi1@gmail.com
echo 🌍 Running on: http://localhost:4200
echo.

:: -------- Move to project directory & run --------
cd /d "%~dp0"
npm start
