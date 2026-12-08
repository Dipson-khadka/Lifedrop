# LifeDrop – Blood Donor Connection Platform

> *Connecting donors. Saving lives.*

## Description

**LifeDrop** is a responsive, multi-page front-end web application that connects blood donors with people who urgently need blood. Users can register as donors, log in, search the donor directory by blood group and location, and submit blood requests.

The project runs entirely in the browser. All data (accounts, donor profiles and blood requests) is stored using the browser's **localStorage**, so no back-end or database is needed. It was built as the Web Development course project for the final assessment.

## Features

- **Home page** – hero section, platform statistics, a "How it Works" guide (Register → Find Donors → Save Lives) and a call-to-action.
- **Donor registration** – full name, email, phone, age (18–65), blood group, location and password (min. 8 characters). Duplicate emails are rejected, and registering creates both a user account and a donor profile.
- **Secure-style password handling** – passwords are never stored as plain text; they are hashed with **SHA-256** (Web Crypto API, with a pure-JavaScript fallback when it is unavailable, e.g. when opened via `file://`).
- **Login / Logout** – email and password login with clear error messages ("Account not found", "Incorrect password"). The session is kept in `sessionStorage`, and the navbar switches to **Logout (Name)** while logged in.
- **Find Donors** – donor directory with filters for **blood group** (A+, A-, B+, B-, AB+, AB-, O+, O-) and **location** (partial, case-insensitive match), plus a live result count. Includes demo profiles so the search can be tested immediately; registered donors appear alongside them with a **Contact Donor** (click-to-call) button.
- **Request Blood** – patient name, required blood group, units (1–20), hospital, location, contact number and required date. Past dates are blocked, and each request is saved with a "Pending" status.
- **Validation and feedback** – HTML5 validation (required fields, phone pattern, min/max) plus JavaScript checks, with success/error messages on every form.
- **Safe rendering** – user-entered text is HTML-escaped before being displayed, to prevent script injection (XSS).
- **Responsive design** – CSS media queries adapt the layout for tablets and phones; a consistent red-themed design uses CSS variables.

## Technologies Used

| Technology | Purpose |
|------------|---------|
| HTML5 | Page structure and semantic markup |
| CSS3 | Styling, CSS variables, Flexbox/Grid layout and media queries (`css/style.css`) |
| JavaScript (Vanilla, ES6+) | Form handling, validation, search/filtering, authentication logic (`js/script.js`) |
| localStorage / sessionStorage | Client-side data storage and login session |
| Web Crypto API (SHA-256) | Password hashing |
| Unsplash | Hero image on the home page |

## Project Structure

```
LifeDrop/
├── index.html        # Home page
├── donors.html       # Find donors (search & filter)
├── register.html     # Donor registration
├── request.html      # Blood request form
├── login.html        # Login page
├── css/
│   └── style.css     # Stylesheet
├── js/
│   └── script.js     # JavaScript logic
└── README.md
```

## How to Run the Project

No installation or build tools are required.

1. **Clone the repository**
   ```bash
   git clone https://github.com/<your-username>/<your-repo-name>.git
   cd <your-repo-name>
   ```
2. **Open the project**
   - Double-click `index.html` to open it in your browser, **or**
   - (Recommended) Use the **Live Server** extension in VS Code: right-click `index.html` → *Open with Live Server*.
3. **Try it out**
   1. Go to **Become a Donor** and create an account.
   2. **Login** with the same email and password.
   3. Visit **Find Donors** and filter by blood group or location.
   4. Visit **Request Blood** and submit a request.

> An internet connection is needed to load the hero image on the home page.
> To reset all saved data, clear the site's localStorage from the browser's developer tools (Application → Local Storage).

## Pages Overview

| Page | File | Description |
|------|------|-------------|
| Home | `index.html` | Introduction, stats and how it works |
| Find Donors | `donors.html` | Search donors by blood group and location |
| Become a Donor | `register.html` | Donor registration form |
| Request Blood | `request.html` | Submit a blood requirement |
| Login | `login.html` | Account login |

## Limitations

This is a front-end-only project. Data is stored in each user's own browser, so donors registered on one device are not visible on another, and client-side password hashing is for learning purposes, not production-level security.

## Future Improvements

- Back-end and database integration (Node.js/Express with MongoDB or MySQL)
- Server-side authentication with salted password hashing
- Email/SMS notifications to matching donors
- Matching blood requests to compatible donors automatically
- Donor availability status and donation history

## Author

**Name: Dipson khadka
**Student ID: 2610412764 
**Course: software engineering
**University: university of bedfordshire/ PCPS

## License

This project was developed for educational purposes.
