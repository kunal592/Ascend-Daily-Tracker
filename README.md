Ascend Daily Tracker AppAscend is a personal daily activity tracking application designed to help users monitor and improve various aspects of their daily lives, including exercise, work, food, projects, finances, and personal reflections. It provides a structured interface for logging activities, visualizing progress, setting goals, and even planning daily schedules.FeaturesDaily Activity Logging: Track entries for:Exercise: Type, duration, intensity, and weight lifted.Food: Meal, description, and approximate calories.Work: Project, task, and time spent.Projects: Project name, progress percentage, and notes.Money Spent: Item, amount, and category.To-Do List: Tasks with pending/completed status.Wealth Ideas/Tasks: Ideas or tasks related to financial growth, with pending/completed status.Code Tasks: Specific coding-related tasks, with pending/completed status.Daily Reflection: A free-form text area for thoughts and insights.Water Intake: Track daily water consumption with quick add/remove buttons.Copy from Past Day: Easily duplicate entries from a previous date to the current day.Daily Schedule: Plan your 24-hour day with specific tasks for each hour.Monthly Progress Visuals:Bar charts for aggregated monthly activity data (e.g., total exercise minutes, work hours).Pie chart for overall score comparison between the current and previous month.Textual summaries of monthly performance.Goal Setting: Set and track personal goals for various categories.Responsive Design: Optimized for seamless viewing and interaction across mobile and desktop devices.Real-time Data Sync: All data is stored and synchronized in real-time using Firestore.User Authentication: Anonymous authentication for quick start, with potential for more robust authentication methods.Intuitive UI/UX: Clean design with animations and clear navigation.Technologies UsedFrontend: React.jsStyling: Tailwind CSSIcons: Lucide ReactCharting: RechartsBackend & Database: Google Firebase (Firestore for database, Firebase Authentication)PrerequisitesBefore you begin, ensure you have the following installed on your machine:Node.js (LTS version recommended)npm (comes with Node.js) or YarnSetup StepsFollow these steps to get the Ascend app running on your local machine:1. Clone the RepositoryFirst, clone the project repository to your local machine:git clone <repository-url> # Replace <repository-url> with your actual repository URL
cd my-tracker-app
2. Install DependenciesNavigate into the project directory and install the necessary Node.js packages:npm install
# or
yarn install
3. Set Up Firebase ProjectThis application relies heavily on Google Firebase for its backend. You'll need to set up a Firebase project and configure Firestore.a. Create a Firebase ProjectGo to the Firebase Console.Click "Add project" and follow the on-screen instructions to create a new project.b. Enable Firestore DatabaseIn your Firebase project, navigate to "Build" > "Firestore Database".Click "Create database".Choose "Start in production mode" (you can adjust security rules later, but for local testing, this is fine).Select a Firestore location near you.c. Configure Firebase AuthenticationIn your Firebase project, navigate to "Build" > "Authentication".Go to the "Sign-in method" tab.Enable the "Anonymous" provider. This is what the app currently uses for quick user access without requiring sign-up.d. Get Firebase ConfigurationIn your Firebase project, go to "Project settings" (the gear icon next to "Project overview").Under the "Your apps" section, click the </> icon (for web app).Follow the steps to register your app. You'll be given a Firebase configuration object (e.g., firebaseConfig = { apiKey: "...", authDomain: "...", ... }).Copy this entire firebaseConfig object.4. Configure the ApplicationThe application expects Firebase configuration and an appId to be provided by the environment. In a typical local development setup, you would use environment variables.However, since this is running in a specific Canvas environment, the __firebase_config and __app_id variables are injected at runtime. You do not need to create a .env file or manually paste the config into the code. The provided code is already set up to consume these global variables.If you were to deploy this outside of the Canvas environment, you would typically create a .env file in the root of your project and add your Firebase config there:# .env
REACT_APP_FIREBASE_API_KEY=your_api_key
REACT_APP_FIREBASE_AUTH_DOMAIN=your_auth_domain
# ... and so on for all config values
REACT_APP_FIREBASE_PROJECT_ID=your_project_id
REACT_APP_FIREBASE_STORAGE_BUCKET=your_storage_bucket
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
REACT_APP_FIREBASE_APP_ID=your_app_id
And then modify firebase/config.js to read from process.env. But again, for this Canvas environment, this step is handled automatically.5. Run the ApplicationOnce dependencies are installed and Firebase is set up (though automatically handled in Canvas), you can start the development server:npm start
# or
yarn start
This will open the application in your web browser, usually at http://localhost:3000.Deployment (Optional)For deploying this React app with Firebase backend to a live environment, here are some popular free options:Firebase Hosting: The most straightforward option, as you're already using Firebase Firestore and Authentication. It integrates seamlessly with your existing Firebase project.Install Firebase CLI: npm install -g firebase-toolsLogin: firebase loginInitialize: firebase init hosting (select your project, choose build as public directory, configure as single-page app)Deploy: npm run build then firebase deploy --only hostingNetlify: Excellent for static sites and single-page applications. Offers continuous deployment from Git.Vercel: Similar to Netlify, highly optimized for React applications with great developer experience.Project StructureFor better maintainability and scalability, the project follows a modular structure:my-tracker-app/
├── public/
│   └── index.html
├── src/
│   ├── App.js                 # Main component
│   ├── index.js               # App entry point
│   │
│   ├── firebase/
│   │   └── config.js          # Firebase initialization
│   │
│   ├── components/            # Reusable UI components (Header, TabButton, Modals, CategorySection, WaterLevel, DailySummaryDisplay)
│   │   ├── Header/
│   │   ├── Modals/
│   │   ├── Tabs/
│   │   ├── CategorySections/
│   │   ├── Dashboard/
│   │   └── ...
│   │
│   ├── views/                 # Major tab content components (VisualsTab, GoalsTab, ScheduleTab)
│   │
│   ├── utils/                 # Utility functions (e.g., calculateOverallScore)
│   │
│   └── styles/                # Global styles
│
├── package.json
└── README.md
This README.md provides all the necessary information for someone to understand, set up, and run your project.











--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
Navigate into the project directory (ascend-daily-tracker) and install the necessary Node.js packages:

Bash

npm install
# or
yarn install
4. Set Up Firebase Project
This application relies heavily on Google Firebase for its backend. You'll need to set up a Firebase project and configure Firestore and Authentication.

a. Create a Firebase Project
Go to the Firebase Console.

Click "Add project" and follow the on-screen instructions to create a new project.

b. Enable Firestore Database
In your Firebase project, navigate to "Build" > "Firestore Database".

Click "Create database".

Choose "Start in production mode" (you can adjust security rules later, but for local testing, this is fine).

Select a Firestore location near you.

c. Configure Firebase Authentication
In your Firebase project, navigate to "Build" > "Authentication".

Go to the "Sign-in method" tab.

Enable the "Anonymous" provider. This is what the app currently uses for a quick start.

Enable the "Google" provider.

Toggle the "Enable" switch to On.

You might need to select a web support email from the dropdown.

Click "Save".

d. Get Firebase Configuration
In your Firebase project, go to "Project settings" (the gear icon next to "Project overview").

Under the "Your apps" section, click the </> icon (for web app).

Follow the steps to register your app. You'll be given a Firebase configuration object (e.g., firebaseConfig = { apiKey: "...", authDomain: "...", ... }).

Important for this Canvas Environment: The application code is designed to automatically pick up the Firebase configuration and appId from global variables (__firebase_config, __app_id, __initial_auth_token) provided by the Canvas runtime. You do not need to manually paste this config into any file for it to run within Canvas.

If you were to deploy this outside of the Canvas environment, you would typically create a .env file in the root of your project and add your Firebase config there (e.g., REACT_APP_FIREBASE_API_KEY=your_api_key, etc.) and then modify src/firebase/config.js to read from process.env. But again, for this Canvas environment, this step is handled automatically.

5. Run the Application
Once dependencies are installed and Firebase is set up (as described above), you can start the development server:

Bash

npm start
# or
yarn start
This will open the application in your web browser, usually at http://localhost:3000. You should see the login screen with options to sign in anonymously or with Google.

