# DevOps Foundations starter

This folder contains Campus Events, a small practice app, and the starter folders for the course. On Windows, run the commands in Git Bash. On macOS or Linux, use your terminal.

From this folder, check that Git, Node.js (major version 24) and the VS Code `code` command can run:

```bash
bash scripts/check-setup.sh
```

Look for `PASS` beside each tool. The check works offline and does not need a GitHub login or a Git commit name or email. If a command is missing, check that it is installed and open a fresh terminal. In VS Code on macOS, open the Command Palette and run **Shell Command: Install 'code' command in PATH**.

To install the app's locked dependencies and start the app locally:

```bash
cd campus-events
npm ci
node server.js
```

`npm ci` fetches the versions in `package-lock.json` and may need internet access. Once the server starts, open <http://localhost:3000> to see the fictional events. Use only invented names to try the registration form. Open <http://localhost:3000/health> to check that the server responds. Press `Ctrl+C` in the terminal to stop it. Saved registrations remain in `campus-events/data/`, which Git ignores.
