# Dev Detective 🔍

A GitHub Profile Search and Battle application built using **HTML, CSS, and JavaScript**. The project integrates with the **GitHub REST API** using **Fetch API** and **Async/Await** to fetch and display user profile data dynamically.

## Live Demo

**Live Website:** [https://dev-detective-pi-seven.vercel.app]

**GitHub Repository:** [https://github.com/mudit2838/Dev-Detective.git]

---

## Project Overview

Dev Detective allows users to search GitHub profiles and view detailed information such as avatar, name, bio, join date, profile link, and repositories.

The project focuses on asynchronous JavaScript, API integration, state management, loading states, error handling, and dynamic DOM rendering.

---

## Features

### GitHub Profile Search

* Search any public GitHub user.
* Display profile details dynamically.
* View latest repositories.

### Loading State

* Displays a loading spinner while API requests are in progress.
* Provides immediate user feedback during data fetching.

### Error Handling

* Handles invalid usernames gracefully.
* Displays a clean "User Not Found" state for 404 responses.
* Prevents application crashes.

### Battle Mode

* Compare two GitHub users simultaneously.
* Fetches both users asynchronously.
* Calculates repository stars.
* Highlights the winner based on comparison results.

### Responsive UI

* Mobile-friendly design.
* Dark and Light mode support.
* Clean and modern interface.

---

## Tech Stack

* HTML5
* CSS3
* JavaScript (ES6+)
* Fetch API
* Async/Await
* GitHub REST API

---

## Project Structure

```text
.
├── index.html
├── README.md
├── Prompts.md
├── css/
│   ├── style.css
│   └── components.css
├── js/
│   ├── api.js
│   ├── app.js
│   ├── battle.js
│   ├── state.js
│   ├── ui.js
│   └── utils.js
```

---

## Key Engineering Concepts Demonstrated

* Asynchronous JavaScript
* Fetch API
* Async/Await
* REST API Integration
* JSON Parsing
* Loading States
* Error Handling
* Dynamic DOM Manipulation
* Modular Architecture
* State Management
* Accessibility Improvements
* Performance Optimization

---

## Sprint Requirements Covered

✅ Search GitHub users using the GitHub REST API

✅ Display avatar, name, bio, join date, and profile URL

✅ Loading state while requests are in progress

✅ 404 error handling for invalid usernames

✅ Fetch and display repositories

✅ Battle Mode comparison

✅ Responsive and accessible UI

---

## Running the Project

1. Clone the repository

```bash
git clone <repository-url>
```

2. Navigate to the project folder

```bash
cd dev-detective
```

3. Open `index.html` using Live Server or any local development server.

---

## Learning Notes

AI tools were used primarily for:

* Understanding API concepts
* Debugging issues
* Reviewing architecture
* Identifying performance improvements
* Improving accessibility and SEO

All implementation, testing, integration, and final engineering decisions were completed manually after reviewing and understanding the recommendations.

---

## Author

**Mudit Kumar**

Sprint 03 – Dev Detective
