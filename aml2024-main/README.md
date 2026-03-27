# aml2024

## About The Project

This project is an interactive music control system for synchronized audio playback,
visualization, and avatar animation. A user uploads music tracks through a web-based
control panel, the system stores the data, creates processing tasks, and later plays
the music together with generated visual effects and an animated avatar.

The project combines several components:

- a web interface for the operator;
- a backend API for uploading, retrieving, and coordinating data;
- a TouchDesigner scene for visual output;
- Redis as the shared storage and communication layer between services.

## Main Features

- upload MP3 files through the control panel;
- browse the available song library;
- add songs to the playback queue;
- send visualization parameters and prompts;
- retrieve generated videos and avatar assets;
- synchronize audio playback with visualization and avatar output.

## Project Structure

### `control-panel`

A React frontend application that serves as the main operator dashboard. It allows the user to:

- upload songs;
- browse available tracks;
- add tracks to the waiting list;
- open the visualization configurator;
- control playback.

Main page:

- `src/pages/controlPanel_page/ControlPanel.js`

### `control-panel-backend`

A Flask backend that provides the API for the frontend application.
It is responsible for:

- receiving uploaded songs;
- reading and writing data in Redis;
- returning the song library;
- serving audio, video, and avatar data;
- managing the waiting list;
- sending scheduler data for synchronization.

Key files:

- `app.py`
- `app/control_panel_api.py`
- `app/redis_api.py`

### `touch-designer`

This folder contains the TouchDesigner project files and supporting Python scripts.
It is used for generating or displaying the visual part of the system.

It includes:

- a TouchDesigner `.toe` project;
- visualization, color, and avatar generation scripts;
- video assets and helper scripts.

## How The System Works

1. The user uploads an `.mp3` file through the frontend.
2. The backend stores the track in Redis.
3. A processing task is created for the song.
4. After processing, the following assets become available:
- visualization output;
- avatar output;
- additional playback-related data.
5. The operator adds the processed song to the waiting list.
6. The frontend plays the audio and displays the visualization and avatar in parallel.

## Technologies

- React
- Flask
- Redis
- TouchDesigner
- JavaScript
- Python

## Project Purpose

This project can be viewed as a control system for a music performance,
interactive installation, or demo setup where audio, visualization,
and avatar animation need to work together and be managed from a single panel.
