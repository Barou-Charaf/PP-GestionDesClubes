# ENSET Clubs — React Frontend

A React application for browsing ENSET student clubs, events, and announcements, with administration screens for clubs, users, rooms, and reservation requests.

## Contribution scope

My contribution to this project is the **frontend only**: building the React interface and integrating the endpoints provided by the existing Laravel API. The backend implementation belongs to the separate [gestion_clubs project](https://github.com/ELHAIDYousef/gestion_clubs). Running or configuring that backend locally does not imply authorship of its API or backend code.

## Features

- Responsive landing page, public club profiles, event listings, announcements, and login.
- Full-size event and announcement image previews with zoom and gallery navigation.
- Login with role-based navigation for `super_admin` and `admin_club` accounts.
- Super administrator screens for clubs, club administrators, users, rooms, and reservation approvals.
- Club administrator screens for profile updates, events, announcements, and room/material reservation requests.
- Forms with validation, image/PDF uploads, loading states, and toast notifications.

## Frontend stack

| Purpose | Technology |
| --- | --- |
| Interface | React 19, JavaScript |
| Development and build | Vite 6 |
| Routing | React Router 7 |
| Styling and animation | Tailwind CSS 4, Framer Motion |
| API requests and server data | Axios, TanStack Query 5 |
| Form validation | React Hook Form, Yup |
| Feedback and icons | React Toastify, Font Awesome, Lucide |

## Repository layout

```text
.
├── README.md                 # Frontend documentation
├── .gitignore
├── Frontend/
│   ├── src/
│   │   ├── assets/           # Images and logos
│   │   ├── pages/            # Public, club, and admin screens
│   │   ├── App.jsx           # Routes, auth state, Query provider
│   │   └── main.jsx          # React entry point
│   ├── public/
│   ├── package.json
│   └── vite.config.js
├── gestion_clubs/            # Separate backend checkout; local only
└── docs/                     # Optional local working notes; ignored
```

## Run the frontend

Use Node.js 22+ and npm. From the repository root:

```bash
cd Frontend
npm ci
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173). Stop the frontend with `Ctrl+C` in its terminal.

The API must also be running on port **8000**. Existing components call `http://localhost:8000/api`; login calls `http://127.0.0.1:8000/api/login`. Uploaded media also comes from port 8000. There is currently no frontend environment variable for the API URL. Keep the backend at this address for local development.

### Run the frontend with Docker Compose

With Docker and the Compose plugin installed, run from the repository root:

```bash
docker compose -f Frontend/compose.yaml up --build --wait
```

Open [http://127.0.0.1:8080](http://127.0.0.1:8080). This builds the React application with Node.js 22 and serves the static output using Nginx. Direct navigation and refreshes on routes such as `/login` and `/admin` are supported. The container has a `/healthz` readiness endpoint.

The container runs the frontend only. Start the API separately using the backend instructions below. API calls originate in your browser, so the existing localhost API URLs still work. This setup is for local use; a remote deployment would need a reachable API URL configured in the frontend first.

Rebuild after changing frontend source. To use another port or stop the frontend:

```bash
FRONTEND_PORT=8081 docker compose -f Frontend/compose.yaml up --build --wait
# Stop when finished:
docker compose -f Frontend/compose.yaml down
```

Port 8080 allows the container to run alongside the Vite development server on port 5173. Local dependencies, build output, `.env` files, and working notes are excluded from the Docker build context.

## Pull request workflow

The workflow in `.github/workflows/frontend-ci.yml` runs on pull requests targeting any branch, including `dev` and `main`, and supports manual runs through GitHub Actions. It:

1. Validates the frontend Compose configuration.
2. Runs `npm ci` and `npm run build` inside the Docker build.
3. Starts the container and waits for its health check.
4. Checks the home page, React route fallbacks, JavaScript/CSS assets, and missing-asset responses.
5. Removes the CI containers, including after a failure.

The job uses read-only repository permissions and does not fetch the local backend repository. These checks validate the frontend container; API integration requires the separate backend. The existing lint command currently reports source errors, so lint is not a required gate in this workflow.

No image publishing or remote deployment is configured. A deployment destination and its credentials must be chosen before adding that step. The PR workflow follows the [checkout action documentation](https://github.com/actions/checkout), and container readiness uses [Compose's `--wait` option](https://docs.docker.com/reference/cli/docker/compose/up/).

## Run the local backend

The Laravel backend is a separate dependency. It is not part of the frontend contribution. Keep its credentials, database, dependencies, and local setup in `gestion_clubs/`.

### This workspace: Docker

A local Docker setup is stored in `gestion_clubs/.local/`. It provides PHP 8.2, Composer, and SQLite, without requiring host PHP or MySQL. These local files are not intended for this repository's remote.

After the initial setup, start or stop the API from the repository root:

```bash
docker compose -f gestion_clubs/.local/compose.yaml up -d
docker compose -f gestion_clubs/.local/compose.yaml logs --tail=50 api
```

The local administrator's credentials are saved in `gestion_clubs/.local/credentials.json`. Use them at `/login`. This file stays local.

To stop the API when finished:

```bash
docker compose -f gestion_clubs/.local/compose.yaml down
```

The database persists in `gestion_clubs/database/database.sqlite`. Local mail uses Laravel's log driver, so no email account is required and account-creation messages stay in `gestion_clubs/storage/logs/laravel.log`.

### A fresh checkout: native PHP

Obtain the backend separately if the folder is absent:

```bash
git clone https://github.com/ELHAIDYousef/gestion_clubs.git gestion_clubs
```

Use PHP compatible with the backend's Composer requirements (the local runtime uses PHP 8.2), Composer, and the required PHP extensions, including PDO SQLite, mbstring, XML/DOM, and fileinfo. From the backend directory:

```bash
cd gestion_clubs
mkdir -p bootstrap/cache storage/framework/cache/data storage/framework/sessions storage/framework/views storage/logs
composer install --no-dev
cp .env.example .env
touch database/database.sqlite
```

Configure `.env` before continuing:

```dotenv
APP_ENV=local
APP_KEY=
APP_DEBUG=true
APP_URL=http://localhost:8000
DB_CONNECTION=sqlite
DB_DATABASE=/absolute/path/to/gestion_clubs/database/database.sqlite
MAIL_MAILER=log
MAIL_FROM_ADDRESS=local@example.test
MAIL_FROM_NAME="ENSET Clubs"
```

Replace the database path with the actual absolute path on your machine. The Docker setup instead uses `/app/database/database.sqlite` inside its container. Never overwrite an existing `.env` or database when restarting.

```bash
php artisan key:generate
php artisan migrate
php artisan storage:link
php artisan serve --host=127.0.0.1 --port=8000
```

The backend's default seeder does not create accounts. For a fresh database, create a local administrator using `php artisan tinker` (or `docker compose -f gestion_clubs/.local/compose.yaml exec api php artisan tinker` from the repository root):

```php
\App\Models\User::create([
    'email' => 'admin@example.test',
    'password' => bcrypt('choose-a-local-password'),
    'role' => 'super_admin',
    'club_id' => null,
]);
```

Choose your own local password, then sign in at `/login`. Use the administrator screens to create clubs, rooms, and club administrator accounts. An empty database has no clubs, events, or announcements until you add them.

## API integration

Paths below are relative to `/api`. These are existing backend endpoints consumed by the frontend.

| Frontend area | Endpoints |
| --- | --- |
| Login | `POST /login` |
| Clubs | `GET /clubs`, `GET /clubs/{id}` |
| Announcements | `GET /announcements`, `GET /announcements/{id}`, `GET /Clubannouncements/{id}` |
| Events / activities | `GET /activities`, `GET /activities/{id}`, `GET /ClubActivity/{id}` |
| Club administration | `POST /clubs`, `DELETE /clubs/{id}`, `POST /clubs/{id}/active`, `POST /clubs/update/{id}` |
| Users | `GET /users`, `DELETE /users/{id}`, `POST /admins` |
| Rooms | `GET /salles`, `POST /salles`, `POST /salles/update/{id}`, `DELETE /salles/{id}`, `GET /salles-available` |
| Room requests | `GET/POST /salle_reservation`, `POST /salle_reservation/update/{id}`, `POST /salle_reservation/{id}/status`, `DELETE /salle_reservation/{id}` |
| Material requests | `GET/POST /materials`, `POST /materials/{id}/status`, `DELETE /materials/{id}` |
| Publishing | `POST /announcements`, `POST /activities` |

Login returns a Sanctum token and user information. The frontend stores the token locally and sends `Authorization: Bearer <token>` on protected requests. The API enforces permissions. Public listings use the API's pagination/search parameters; upload forms send multipart data.

## Available commands

Run these inside `Frontend/`:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the frontend into `dist/` |
| `npm run build:collages` | Regenerate the composed landing-page images from the original assets |
| `npm run preview` | Serve the built frontend locally; the API must run separately |
| `npm run lint` | Run the existing ESLint checks |

### Landing-page artwork

Each overlapping photo group is a single transparent WebP image in `Frontend/src/assets/collages/`. Its proportions stay fixed as the layout resizes. The original photos and logos are preserved in `Frontend/src/assets/`; edit the composition coordinates in `Frontend/scripts/build-collages.mjs` and run `npm run build:collages` to regenerate the artwork. The generated images are included in the frontend, so normal builds do not need to regenerate them.

## Troubleshooting

- **API connection errors:** verify the backend is listening on port 8000 and check [the clubs endpoint](http://127.0.0.1:8000/api/clubs).
- **Login fails:** create an account in the local database and use that account's credentials.
- **Images or PDFs fail to load:** run `php artisan storage:link` in the backend and keep the API available on port 8000.
- **CORS errors:** the backend must permit the frontend origin. Its supplied local CORS configuration permits API requests from all origins.
- **Port 5173 is occupied:** stop the existing frontend process before starting another with `--strictPort`.

## Git boundaries

Frontend changes and this README can be published. `/gestion_clubs/`, `docs/` directories, and local `.env` files are listed in the root `.gitignore`; frontend dependencies and build output are ignored by `Frontend/.gitignore`.

This checkout originally recorded `gestion_clubs` as a Git repository reference (a gitlink). Ignore rules do not remove already tracked entries.

While that reference remains tracked, the root `.gitmodules` supplies its required metadata. GitHub checkout inspects this metadata during credential cleanup even with `submodules: false`. The workflow keeps backend checkout disabled, and `update = none` also disables its default submodule update. This metadata does not publish local backend changes.

To stop tracking that reference while retaining the backend files locally, run the following **when you are ready to stage that change yourself**:

```bash
git rm --cached gestion_clubs
```

This command stages removal of the reference from the parent repository; it does not delete the backend directory. No staging or commits are performed by the local setup. Backend development remains separate from this frontend repository.
# Run with Docker Compose

The repository root Compose file builds the React frontend and Laravel API. Docker Compose must be installed, and the `gestion_clubs` submodule must be checked out.

```sh
docker compose up --build
```

Open the frontend at <http://localhost:8080>. The API is available at <http://localhost:8000>. Set `FRONTEND_PORT` or `BACKEND_PORT` in the shell to use different host ports. The API container uses SQLite and stores its database and uploaded files in named Docker volumes. On first start it creates an application key and runs pending migrations.

Stop the services with `docker compose down`. To remove the persisted database and uploads as well, use `docker compose down --volumes`.
