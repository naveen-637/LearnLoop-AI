# LearnLoop AI

**Learn smarter. Grow faster.**

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express%205-339933?logo=node.js&logoColor=white)
![Gemini](https://img.shields.io/badge/Google%20Gemini-2.5%20Flash-4285F4?logo=google&logoColor=white)

LearnLoop AI is an AI-powered personal learning assistant built with React, Vite, Node.js, Express, and the Google Gemini API (`@google/genai`). It helps students and developers turn any topic or study material into beginner-friendly explanations, structured summaries, interactive flashcards, practice quizzes, and placement interview preparation.

---

## Problem It Solves

Students and self-learners often spend too much time switching between dense documentation, note-taking apps, and quiz tools. LearnLoop AI brings these workflows into one focused dark-themed study workspace so learners can understand a concept, review key points, and test themselves in seconds.

---

## Key Features

1. **Simple Explanation** — Breaks down complex topics into beginner-friendly language with real-world examples.
2. **Smart Summary** — Generates concise, structured summaries with key takeaways and bullet points.
3. **Flashcards** — Creates interactive question-and-answer flashcards with click-to-flip cards, Study View (Previous/Next navigation), and Grid View.
4. **Practice Quiz** — Generates 5 multiple-choice questions with selectable options, automatic score calculation, and answer explanations.
5. **Interview Prep** — Produces placement-focused interview questions with clear, concise answers.

### Additional Workspace Capabilities
- **Local Session History** — Automatically saves recent study sessions in `localStorage` so you can revisit any topic.
- **My Learning Overview** — Displays session counts across study modes.
- **Polished UX** — Live backend health status, character counter, Copy to Clipboard, Clear/Reset, loading indicators, error handling with Retry, and responsive mobile navigation.

---

## Tech Stack

- **Frontend:** React 19, Vite 8, Custom CSS, `lucide-react`
- **Backend:** Node.js, Express 5, CORS, `dotenv`
- **AI Integration:** Google Gemini API (`@google/genai`, `gemini-2.5-flash`)

---

## Project Structure

```text
learnloop-ai/
├── server/
│   ├── .env                 # Private environment variables (not committed)
│   ├── .gitignore
│   ├── index.js             # Express server & Gemini API integration
│   └── package.json
├── src/
│   ├── components/
│   │   ├── FlashcardsView.jsx
│   │   ├── QuizView.jsx
│   │   └── TextResultView.jsx
│   ├── App.css              # Dark purple dashboard & responsive styles
│   ├── App.jsx              # Main application & workspace views
│   └── main.jsx
├── .gitignore
├── index.html
├── package.json
└── README.md
```

---

## Local Setup & Installation

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd learnloop-ai
```

### 2. Install dependencies
Install frontend dependencies in the root folder:
```bash
npm install
```

Install backend dependencies in the `server` folder:
```bash
cd server
npm install
cd ..
```

### 3. Configure Environment Variables
Create a `.env` file inside the `server/` directory (`server/.env`) and add your Google Gemini API key:

```env
GEMINI_API_KEY=your_gemini_api_key_here
PORT=5000
```

> **Security Note:** Never commit `server/.env` or expose your `GEMINI_API_KEY` in frontend code. Both `.env` and `server/.env` are excluded in `.gitignore`.

### 4. Run the Application Locally
Open two terminals:

**Terminal 1 — Start the Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 — Start the Frontend:**
```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Usage

1. Confirm the top-right status indicator shows **AI connected**.
2. Choose one of the five learning modes (**Simple Explanation**, **Smart Summary**, **Flashcards**, **Practice Quiz**, or **Interview Prep**).
3. Enter a topic or paste your study notes in the input box.
4. Click **Generate learning content**.
5. Use **Copy** to copy the generated material, **Clear** to reset, or **History** in the sidebar to revisit previous sessions.

---

## Screenshots

### AI Learning Studio Homepage
Overview of the dark-themed workspace and the five AI-powered learning modes.

![AI Learning Studio Homepage](./screenshots/studio-home.png)

### Learning Input Interface
Topic and study-material input panel with character counter and mode selection.

![Learning Input Interface](./screenshots/studio-input.png)

### My Learning Dashboard
Local study overview tracking generated sessions, flashcard sets, and practice quizzes.

![My Learning Dashboard](./screenshots/my-learning.png)

---

## Future Improvements

- Export study notes and flashcards as PDF or Markdown files.
- User authentication and cloud-synced study history.
- Difficulty level selector (Beginner, Intermediate, Advanced) for quizzes and interview prep.
## 🚀 Live Demo

[Open LearnLoop AI](https://learn-loop-ai-seven.vercel.app/)
