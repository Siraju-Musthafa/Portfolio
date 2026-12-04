# Sirajul Musthafa --- Developer Portfolio

A full-stack developer portfolio built with **React**, **Vite**,
**Django**, and **Django REST Framework**. The website presents
portfolio content publicly while providing a protected admin area to
manage portfolio data.

## Features

### Public portfolio

-   Responsive portfolio website.
-   Hero, About, Skills, Projects, Services, Experience, Education, and
    Contact sections.
-   Project listing and project detail pages.
-   Contact enquiry form connected to the Django API.
-   Animated interactions and responsive layouts.

### Admin dashboard

-   Admin authentication using JWT.
-   Protected admin routes.
-   CRUD management for:
    -   Projects
    -   Project images
    -   Skills
    -   Experience
    -   Education
    -   Services
    -   Contact enquiries
-   Image and video upload fields where supported by the models.

## Technology stack

  Area                    Technology
  ----------------------- ----------------------------------------------------------
  Frontend                React, Vite, JavaScript
  Styling and animation   CSS, GSAP, Lucide React
  Backend                 Python, Django, Django REST Framework
  Authentication          JWT
  Database                Configure the database supported by your Django settings
  API communication       Axios

## Repository structure

The exact folder names may differ depending on how the repository was
created. A typical layout is:

``` text
portfolio/
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── .env.example
├── backend/
│   ├── manage.py
│   ├── portfolio_pro/
│   ├── portfolio_app/
│   └── requirements.txt
└── README.md
```

## Run locally

### 1. Clone the repository

``` bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd <YOUR_REPOSITORY_FOLDER>
```

### 2. Start the backend

``` bash
cd backend
python -m venv venv
```

Activate the environment:

**Windows**

``` bash
venv\Scripts\activate
```

**macOS / Linux**

``` bash
source venv/bin/activate
```

Install dependencies:

``` bash
pip install -r requirements.txt
```

Create a backend `.env` file using the variables required by your Django
settings. See `backend/README.md` for the configuration template.

Run migrations and start Django:

``` bash
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

The API is expected to be available at:

``` text
http://127.0.0.1:8000/api/
```

### 3. Start the frontend

Open a second terminal:

``` bash
cd frontend
npm install
```

Create `frontend/.env`:

``` env
VITE_API_URL=http://localhost:8000
```

Start Vite:

``` bash
npm run dev
```

Open the local URL printed by Vite, commonly `http://localhost:5173`.

## API overview

The public API routes used by the portfolio include:

  Method   Endpoint                  Purpose
  -------- ------------------------- --------------------------
  GET      `/api/projects/`          List published projects
  GET      `/api/projects/<slug>/`   Project details
  GET      `/api/skills/`            List active skills
  GET      `/api/experience/`        List active experience
  GET      `/api/services/`          List active services
  POST     `/api/contact/`           Submit a contact enquiry
  POST     `/api/admin/login/`       Admin login

Admin CRUD endpoints are mounted under `/api/admin/` and require an
authenticated admin account. Check `backend/README.md` and the Django
URL configuration for the exact registered routes.

## Deployment

A possible low-cost deployment arrangement is:

-   Frontend: Vercel
-   Django API: Render
-   PostgreSQL: Neon
-   Uploaded media: Cloudinary

Free-tier availability, quotas, sleep behaviour, and storage limits can
change. Configure production environment variables, `ALLOWED_HOSTS`,
CORS, CSRF trusted origins, database settings, and persistent media
storage before publishing.

## Security

-   Do not commit `.env` files, secret keys, database passwords, JWT
    secrets, or cloud credentials.
-   Keep production `DEBUG=False`.
-   Use HTTPS in production.
-   Restrict admin endpoints to authorized administrators.
-   Configure CORS for the deployed frontend origin rather than allowing
    every origin.

## Project status

This repository is a personal portfolio project. Update this README as
deployment URLs, environment variables, and project features are
finalized.

## Author

**Sirajul Musthafa**

-   Portfolio: `<YOUR_PORTFOLIO_URL>`
-   GitHub: `<YOUR_GITHUB_PROFILE_URL>`
-   LinkedIn: `<YOUR_LINKEDIN_PROFILE_URL>`
