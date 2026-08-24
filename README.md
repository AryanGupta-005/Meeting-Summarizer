# Meeting Summarizer

Meeting Summarizer is a web application that converts meeting audio into clear, action-oriented notes. Upload a recording to receive a transcript, summary, key decisions, risks, and action items with owners and due dates.

## Demo Video

[▶️ Watch the Meeting Summarizer Demo](https://drive.google.com/file/d/1jsmTyoyS5TimhEHUl_yN4c__LiA-I_vm/view?usp=sharing)

## Features

* Upload meeting audio files
* Supports MP3, M4A, WAV, MP4, MPEG, MPGA, and WebM
* Audio transcription using OpenAI
* AI-generated meeting summaries
* Key decisions and risks extraction
* Action items with owners and due dates
* Local storage of processed meeting results
* Simple and responsive upload interface

## Tech Stack

* **Node.js**
* **Express.js**
* **Multer** — file uploads
* **OpenAI API** — transcription and summarization
* **HTML, CSS, JavaScript** — frontend

## Setup

### 1. Install Dependencies

```powershell
npm.cmd install
```

### 2. Configure Environment Variables

Create a `.env` file in the project root:

```env
OPENAI_API_KEY=your_openai_api_key
PORT=3000
```

**Never commit your `.env` file or expose your OpenAI API key.**

### 3. Start the Application

```powershell
npm.cmd run dev
```

### 4. Open the Application

Open the following URL in your browser:

```text
http://localhost:3000
```

## Usage

1. Enter an optional meeting title.
2. Upload a meeting recording up to **25 MB**.
3. Click **Transcribe & summarize**.
4. Wait for the AI processing to complete.
5. Review the generated:

   * Transcript
   * Summary
   * Key decisions
   * Risks
   * Action items
   * Owners and due dates

## Project Structure

```text
Meeting-Summarizer/
├── public/
│   ├── index.html       # User interface
│   ├── styles.css       # Application styling
│   └── app.js           # Frontend logic
├── data/
│   └── meetings.json    # Locally stored meeting results
├── server.js            # Express backend and OpenAI integration
├── package.json         # Dependencies and scripts
├── .env                 # API key configuration (not committed)
└── README.md            # Project documentation
```

## API Workflow

1. The user uploads a meeting recording through the web interface.
2. The Express backend receives the uploaded file using Multer.
3. The audio is sent to OpenAI for transcription.
4. The generated transcript is passed to the summarization model.
5. The model generates structured meeting information:

   * Summary
   * Key decisions
   * Action items
   * Owners and due dates
   * Risks and follow-ups
6. The structured results are saved locally.
7. The results are displayed in the browser.

## Security Notes

* Keep your OpenAI API key private.
* Never upload `.env` to GitHub.
* Uploaded audio files are deleted after processing.
* Only transcripts and structured meeting notes are stored locally.
* Do not commit sensitive credentials or personal meeting data.

## Requirements

* Node.js
* npm
* OpenAI API key
* Internet connection for OpenAI API requests

## License

This project is intended for educational and demonstration purposes.
