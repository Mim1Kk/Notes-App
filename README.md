# On Quack 🦆 — Notes & Tasks App

On Quack is a small notes and to-do app I built with plain HTML, CSS and JavaScript. You can write notes, rate how important they are, lock private ones behind a password, and keep a separate list of tasks. Everything is saved in your browser, so there's no account and no server.

<!-- Add your live demo link here once GitHub Pages is on (it should be https://mim1kk.github.io/Notes-App/):
**Try it live:** https://mim1kk.github.io/Notes-App/index.html
-->

> **Status:** notes and tasks both work. I'm still polishing the mobile layout (see [What's next](#whats-next)).

## Features

### Notes
- Create, edit and delete notes (deleting plays a short shrink animation)
- Rate each note's importance from 1 to 5 stars
- Every note is timestamped when it's created
- Sort by latest date, earliest date, most important or least important
- **Hidden notes:** protect a note with a password. Its content is blurred on the card, and you have to enter the password to open or edit it
- Expand any note in a popup to read the full text
- Friendly empty state with a button to add your first note
- Notes are saved in `localStorage`, so they're still there after you refresh

### Tasks
- Add tasks with an importance rating and a timestamp
- Tick tasks off as done (and untick them again)
- Edit or delete any task
- Sort by latest date, earliest date, most important or least important
- Tasks are saved in `localStorage`

## Built With

- HTML5, including the `<dialog>` element for popups
- CSS3 with custom properties (a green "eggshell and teal" theme), Grid and Flexbox
- Vanilla JavaScript: DOM manipulation, template strings and the Web Storage API
- Google Fonts: [Shantell Sans](https://fonts.google.com/specimen/Shantell+Sans) and [Lato](https://fonts.google.com/specimen/Lato)

No frameworks or libraries.

## Running it yourself

There's nothing to install:

```bash
git clone https://github.com/Mim1Kk/Notes-App.git
cd Notes-App
```

Then open `index.html` in your browser. Use the buttons in the header to switch between **Your Notes** and **Your Tasks**.

## Project structure

```
Notes-App/
├── index.html          # Home page
├── note-section.html   # Notes page (cards, dialogs, sort menu)
├── to-do-section.html  # Tasks page
├── index.css           # Styles for all pages
├── index.js            # Notes logic
└── tasks.js            # Tasks logic
```

## What's next

- Testing and improving the layout on small phone screens
- Filtering (for example, hiding completed tasks)
- A better way to generate note and task IDs than the current timestamp
- Creating timed tasks with real deadlines!

## Good to know

- **Hidden notes are a privacy convenience, not real security.** The password is stored as plain text in your browser's `localStorage`, so anyone with access to your browser's developer tools could read it. Please don't store anything truly sensitive.
- Notes and tasks live only in the browser you used. Clearing your site data deletes them.

