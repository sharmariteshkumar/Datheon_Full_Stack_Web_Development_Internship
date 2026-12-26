# FocusFlow — Dynamic Task Manager

A responsive task manager built with HTML, CSS and vanilla JavaScript.

## Features
- Create, read, update and delete tasks
- Work, Personal, Study and Other categories
- Due dates with today/overdue labels
- All, Active and Completed filters
- Search and sort tasks
- Mark tasks complete/incomplete
- Drag-and-drop task reordering
- Automatic persistence using browser `localStorage`
- Responsive layout for mobile and desktop

## Run in VS Code
1. Extract this project ZIP.
2. Open the `focusflow-vscode` folder in Visual Studio Code.
3. Open `index.html` in a browser, or use the VS Code **Live Server** extension and click **Go Live**.
4. Add a task using the green **Add task** button.

> Tasks are saved in the browser's localStorage. They remain after refresh in the same browser, but are not synced between different devices/browsers.

## Upload to GitHub and publish with GitHub Pages
1. Create a new repository on GitHub (for example `focusflow-task-manager`).
2. Upload `index.html`, `style.css`, `script.js` and `README.md` to the repository root, or push this folder using Git.
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch **main** and folder **/(root)**, then click **Save**.
6. Wait for the Pages deployment to finish. Your public website link will appear in the Pages section, usually:
   `[https://YOUR-USERNAME.github.io/focusflow-task-manager/](https://github.com/sharmariteshkumar/Datheon_Full_Stack_Web_Development_Internship/blob/main/Datheon-task2)`

## Project files
- `index.html` — page structure
- `style.css` — responsive design
- `script.js` — task CRUD, filters, drag/drop and localStorage
