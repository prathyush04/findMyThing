# FindMyThing

FindMyThing is a full-stack web application designed to help people reunite with their lost belongings. The platform allows users to report lost items, post found items, and communicate securely to verify ownership and arrange the return of the items.

## Architecture

The project is structured into two main parts: a robust .NET C# backend API and a dynamic React frontend.

### Backend

The backend is built with ASP.NET Core Web API, providing a secure and scalable foundation.
- Framework: .NET (C#)
- Database: SQLite with Entity Framework Core for Object-Relational Mapping (ORM)
- Authentication: JSON Web Tokens (JWT) for secure, stateless user sessions
- Image Storage: Cloudinary integration for handling item image uploads
- Core Features:
  - User Authentication (Registration, Login, Authorization)
  - Items Management (Report Lost/Found items, categorize, track status)
  - Claim Requests (Users can claim an item they believe is theirs)
  - Real-time Chat (Communication between users to verify claims)
  - Notifications (Alerts for claims and messages)

### Frontend

The frontend is a Single Page Application (SPA) built with React and Vite for fast development and optimized builds.
- Framework: React 19
- Build Tool: Vite
- Styling: Custom CSS with Lucide React for iconography
- Routing: React Router DOM
- HTTP Client: Axios for API requests
- Key Views:
  - Home Dashboard (Browse lost and found items)
  - Item Details (View specific item information, images, and status)
  - Report Item (Form to submit a new lost or found item)
  - User Authentication Pages (Login and Registration)
  - Admin Dashboard (Administrative controls)

## Getting Started

Follow these instructions to set up the project on your local machine for development and testing.

### Prerequisites

Ensure you have the following installed:
- .NET SDK (version appropriate for the project, typically .NET 8.0 or later)
- Node.js (version 18 or later)
- npm (Node Package Manager)

### Backend Setup

1. Open a terminal and navigate to the `backend` directory.
   ```bash
   cd backend
   ```
2. Configure your environment variables. Open `appsettings.json` or `appsettings.Development.json` and ensure the database connection string and JWT settings are properly configured. You will also need to add your Cloudinary credentials.
3. Apply database migrations to set up the SQLite database schema.
   ```bash
   dotnet ef database update
   ```
4. Run the application.
   ```bash
   dotnet run
   ```
   The API will typically be available at `http://localhost:5000` or `https://localhost:5001`. A Swagger interface is available in development mode for easy API testing and exploration.

### Frontend Setup

1. Open a new terminal and navigate to the `frontend` directory.
   ```bash
   cd frontend
   ```
2. Install the necessary dependencies.
   ```bash
   npm install
   ```
3. Start the development server.
   ```bash
   npm run dev
   ```
   The frontend will be accessible at the URL provided in the terminal (usually `http://localhost:5173`).

## Usage Workflow

1. Registration: A new user creates an account.
2. Reporting: A user can report an item they lost, or an item they found. They can provide a title, description, category, location, date, and upload an image.
3. Discovery: Users can browse the platform for items.
4. Claiming: If a user recognizes a found item as their own, they can submit a claim.
5. Verification: The finder and the claimer can use the built-in chat to ask identifying questions and arrange a meeting.
6. Resolution: Once the item is returned, the item's status can be updated to "Resolved".

## License

This project is proprietary and confidential unless otherwise specified.
