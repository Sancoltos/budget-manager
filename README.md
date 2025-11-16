# Roommate Bill Splitter — Budget Manager

A simple, lightweight tool that helps roommates track shared bills, payments, and monthly balances. Runs entirely on the user's machine with no accounts, no cloud storage, and no external dependencies beyond Node.js.

PLEASE NOTE!!! ON FIRST RUN YOU WILL NEED TO RUN AS ADMINISTRATOR! The script needs admin access to install node.js 
on your machine and will fail otherwise. after first run you can run the script without admin level access. To run 
at admin level please right click the start_app.bat file and click run as administrator :P

## Overview

This project includes:

* A browser-based interface (`index.html`)
* A lightweight Node.js server for saving data (`server.js`)
* A Windows-friendly launcher (`start_app.bat`) for non-technical users

## Features

* Add and track monthly bills
* Record payments between roommates
* Automatically compute balances and suggested settlements
* Import and export all data as JSON
* Stores data locally in the `data/` directory
* Works offline once installed
* No external services or network requirements

## Running the Application (Windows)

### Option A — Using the One-Click Launcher

Run the following file:

```bash
start_app.bat
```
as administrator!!

The launcher will:

1. Display a text-based welcome banner
2. Check whether Node.js is installed
3. Install Node.js automatically if it is not found
4. Install required Node packages (`npm install`)
5. Start the local server
6. Provide a link to open the app in the browser
7. Allow the user to press `Q` to shut down the server and exit

Once started, open this URL in your browser:

```
http://localhost:8080
```

All files are located in the zip folder so just download that

### Running Manually (Developer Mode)

If you prefer to run the app manually rather than through the launcher:

**Install Dependencies**

```bash
npm install
```

**Start the Server**

```bash
node server.js
```

**Open the Application**

Navigate to:

```
http://localhost:8080
```

## Project Structure

```
BUDGET MANAGER/
│
├── data/                     # Persistent data storage
├── node_modules/             # Installed dependencies
│
├── node-installer/           # Optional Node.js installer bundle
│     └── node-v20.x.msi
│
├── start_app.bat             # Windows one-click launcher
│
├── app.js                    # Front-end logic
├── index.html                # User interface
├── styles.css                # Styling
│
├── server.js                 # Node.js server for persistence
├── package.json              # Dependencies and scripts
├── package-lock.json
└── state.json (optional)     # Example or initial data
```

## Requirements

* Node.js (automatically installed by `start_app.bat` if not present)
* Modern web browser (Chrome, Firefox, Edge, Safari)

## Data Storage

All data is stored locally in the `data/` directory. No information is sent to external servers or cloud services.

## Support

For issues or questions, please refer to the project documentation or create an issue in the project repository.