# PersonalExpenceTracker

A mobile expense tracker app built with **React Native (Expo)** and a local **SQLite** database using `expo-sqlite`. It was developed in Mobile Application Development Practical Tutorial 08 (Local Relational Storage with SQLite).

## What We Built in This Lab Session

In this lab session, we built an Expense Tracker app that stores its data locally on the device using SQLite. Using VS Code, we:

- Created an Expo project and installed `expo-sqlite`.
- Initialized the database with `SQLiteProvider` and created an `expenses` table (`id`, `title`, `amount`, `category`, `date`).
- Wrote all SQL queries in a separate file (`db/database.tsx`) using parameterized queries (`?` placeholders):
  - **INSERT** to add a new expense
  - **SELECT** to read expenses, filtered by category and search text
  - **SUM** to calculate the total of the filtered expenses
  - **UPDATE** to edit an existing expense by ID
  - **DELETE** to remove an expense by ID
- Built the main screen (`app/index.tsx`) with a total summary card, an add/edit form with category chips, a search bar, a category filter bar and a list of expense cards.
- Added input validations (empty title, empty amount, non-numeric amount, amount not greater than 0).
- Styled the app with a StyleSheet to match the given UI screenshots.

## Features

- Add an expense with a title, amount and category (Food, Transport, Bills, Other)
- The date is saved automatically
- Tap a card to edit and update an expense
- Delete an expense
- Search expenses by title
- Filter expenses by category
- The total changes with the selected filter

## Project Structure

```
├── app/
│   ├── _layout.tsx     # Wraps the app with SQLiteProvider
│   └── index.tsx       # Main Expense Tracker UI
├── db/
│   └── database.tsx    # All SQL queries and database initialization
└── Output_Screens/     # Output screenshots
```

## How to Run

```
npm install
npx expo start
```

Then open the app on a phone with Expo Go, or on an emulator.

## Technologies Used

- React Native (Expo)
- Expo Router
- expo-sqlite (SQLite)
- TypeScript
