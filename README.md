# TravelGenie ✈️

TravelGenie is a full-stack travel planning platform that helps users discover destinations, explore travel packages, plan trips, and manage their travel activities in one place. It brings together trip management, budget tracking, wishlists, packing checklists, and AI-powered travel assistance to make travel planning easier and more organized.

## Features

- **Destination Discovery:** Browse destinations and explore travel details.
- **Travel Packages:** Explore available travel packages.
- **User Authentication:** Register, log in, and manage accounts with session-based authentication.
- **Wishlist:** Save and manage favourite destinations.
- **Trip Management:** Create, view, and manage planned trips and booking records.
- **Budget Tracker:** Track and manage travel expenses.
- **Packing Checklist:** Create and manage checklists for upcoming trips.
- **User Profile:** View and update profile information.
- **AI Travel Assistant:** Get travel-related suggestions and assistance using the Groq API.
- **Trip Journal:** Save day-wise travel memories, favourite places, and upload photos.
- **Contact Us:** Send messages through an email-enabled contact form.
- **Newsletter:** Subscribe to travel updates through the newsletter feature.

## Tech Stack

### Frontend
- React
- Vite
- JavaScript (JSX)
- HTML
- CSS

### Backend
- Node.js
- Express.js
- JavaScript
- REST APIs

### Database and Storage
- MongoDB Atlas – Cloud database hosting
- MongoDB GridFS – Storage for Trip Journal photos

### Authentication and Integrations
- Session-based authentication using secure HTTP-only cookies
- PBKDF2 password hashing
- Groq API – AI-powered travel assistance
- EmailJS – Contact Us and Newsletter email integration

### Development Tools
- Visual Studio Code
- npm
- Git and GitHub

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/prachilund22/Travelgenie.git
cd Travelgenie
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root using `.env.example` as a reference.

Add the required configuration values for:

- MongoDB Atlas connection
- Groq API integration
- Session and authentication settings
- Any other backend configuration used by the application

Keep your actual `.env` file private. Never upload database credentials, API secrets, or session secrets to GitHub.

### 4. Start the Application

```bash
npm run dev
```

This starts the development environment for the client and server.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the client and server |
| `npm run build` | Build the client for production |
| `npm run preview` | Preview the production build |
| `npm run test:assistant` | Run assistant tests |
| `npm run test:auth` | Run authentication tests |

## Project Structure

```text
TravelGenie/
│
├── src/
│   ├── App.jsx
│   ├── api.js
│   ├── authStorage.js
│   ├── budgetStorage.js
│   ├── profileData.js
│   ├── tripJournalStorage.js
│   ├── tripsStorage.jsx
│   ├── wishlistStorage.jsx
│   └── ...
│
├── server/
│   ├── server.js
│   ├── dataApi.js
│   ├── authStorage.test.js
│   └── ...
│
├── .env.example
├── package.json
├── package-lock.json
└── vite.config.js
```

## Database

TravelGenie uses **MongoDB Atlas** as its cloud-hosted database.

The backend connects to MongoDB Atlas to store and retrieve application data, including user information, trips, wishlists, budgets, and other travel-related records.

MongoDB GridFS is used to store and retrieve Trip Journal photo uploads.

## Security

- Session-based user authentication.
- Password hashing using PBKDF2.
- HTTP-only cookies for session handling.
- Backend authentication and ownership checks for protected user data.
- Environment variables for sensitive configuration.

## Project Goal

The goal of TravelGenie is to provide a convenient platform where users can discover destinations, organize trips, manage expenses, save travel memories, and receive AI-powered travel assistance through a single application.
