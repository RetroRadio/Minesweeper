# Firebase Setup Guide

This guide will walk you through setting up Firebase for the Minesweeper application.

## Prerequisites
- Google account
- Node.js and npm installed

## Step 1: Create a Firebase Project

1. Go to the [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" or "Create a project"
3. Enter a project name (e.g., "minesweeper-clone")
4. (Optional) Enable Google Analytics
5. Click "Create project"

## Step 2: Register Your Web App

1. In your Firebase project, click the **web icon** (`</>`) to add a web app
2. Enter an app nickname (e.g., "Minesweeper Web App")
3. **Check** "Also set up Firebase Hosting"
4. Click "Register app"
5. **Copy the Firebase configuration object** - you'll need this in Step 4

## Step 3: Enable Firebase Services

### Enable Authentication
1. In the Firebase Console, go to **Build** > **Authentication**
2. Click "Get started"
3. Go to the **Sign-in method** tab
4. Enable **Anonymous** authentication
5. Click "Save"

### Enable Firestore Database
1. Go to **Build** > **Firestore Database**
2. Click "Create database"
3. Choose **Start in production mode**
4. Select a location (choose one close to your users)
5. Click "Enable"

## Step 4: Configure Environment Variables

1. In your project directory, create a file named `.env.local`
2. Copy the contents from `.env.example`
3. Fill in the values from the Firebase config you copied in Step 2:

```env
VITE_FIREBASE_API_KEY=your_actual_api_key
VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

4. **NEVER commit .env.local to git** - it's already in .gitignore

## Step 5: Update Firebase Project ID

1. Open `.firebaserc`
2. Replace `"your-project-id-here"` with your actual Firebase project ID

## Step 6: Install Firebase CLI (for deployment)

```bash
npm install -g firebase-tools
```

## Step 7: Login to Firebase CLI

```bash
firebase login
```

## Step 8: Deploy Security Rules

```bash
firebase deploy --only firestore:rules
firebase deploy --only firestore:indexes
```

## Step 9: Test the Connection

1. Restart your development server:
```bash
npm run dev
```

2. Open the browser console - you should see:
```
✓ Firebase initialized successfully
```

## Step 10: Deploy to Firebase Hosting (when ready)

```bash
npm run build
firebase deploy
```

Your app will be live at: `https://your-project-id.web.app`

## Troubleshooting

### "Firebase not initialized" error
- Check that `.env.local` exists and has all required variables
- Restart the dev server after creating/modifying `.env.local`

### "Permission denied" errors
- Ensure Firestore rules are deployed: `firebase deploy --only firestore:rules`
- Check that anonymous authentication is enabled

### Build errors
- Run `npm install` to ensure Firebase SDK is installed
- Check that all Firebase imports are correct

## Security Notes

- ✅ Environment variables are used (not hardcoded)
- ✅ `.env.local` is in `.gitignore`
- ✅ Firestore rules restrict access to user's own data
- ✅ Anonymous authentication is enabled (no email/password required)

## Next Steps

Once Firebase is set up, you can:
- Track user statistics
- Save best times
- Create leaderboards
- (Future) Add multiplayer features

---

Need help? Check the [Firebase Documentation](https://firebase.google.com/docs)
