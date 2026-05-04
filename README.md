# QuoteGPT - AI-Powered Quote Chatbot

QuoteGPT is a modern, responsive web application that acts as your personal AI-powered quote assistant. By typing in how you're feeling or requesting motivation on a specific topic, the chatbot leverages the **Google Gemini API** (via a secure Python backend) to dynamically generate and serve you the perfect quote.

## Features
- **Dynamic AI Quote Generation:** Uses the `gemini-2.5-flash` model to analyze your feelings and generate highly contextual quotes.
- **Secure Backend:** Communication with the Google Gemini API is securely handled through a local Python Flask server, preventing your API keys from being exposed in the frontend.
- **Beautiful UI:** A sleek, responsive user interface with a built-in Dark Mode / Light Mode toggle.
- **Save & Favorite:** Save quotes to your local favorites list directly within the browser, powered by `localStorage`.
- **Copy & Share:** Quickly copy quotes to your clipboard to share with others.

## Tech Stack
- **Frontend:** Vanilla HTML5, CSS3, and JavaScript
- **Backend:** Python 3, Flask, Flask-CORS
- **AI Integration:** Google Gemini API (`gemini-2.5-flash`)

---

## 🛠️ Installation & Setup

Follow these steps to configure and run the project locally on your machine.

### Prerequisites
- Python 3.8+ installed on your system.
- A valid Google Gemini API Key. (You can get one from [Google AI Studio](https://aistudio.google.com/)).

### 1. Clone or Download the Project
Make sure you are in the root directory of the project (e.g., `d:\QutotebotAI`).

### 2. Set Up a Virtual Environment (Recommended)
It's best practice to run Python projects within a virtual environment. Open your terminal in the project directory and run:
```bash
python -m venv venv
```
Activate the virtual environment:
- **Windows:**
  ```bash
  .\venv\Scripts\activate
  ```
- **macOS/Linux:**
  ```bash
  source venv/bin/activate
  ```

### 3. Install Dependencies
Install the required Python packages for the backend server:
```bash
pip install -r requirements.txt
```

### 4. Configure Your API Key
In the root directory, there is a file named `.env`. Open it and replace the placeholder with your actual Gemini API key:
```env
GEMINI_API_KEY=your_actual_api_key_here
```
*(Note: Never share or commit your `.env` file to a public repository!)*

---

## 🚀 Running the Project

To run QuoteGPT, you need to start the backend server and open the frontend interface.

### Step 1: Start the Backend Server
In your terminal (with the virtual environment activated), run the Flask application:
```bash
python app.py
```
*You should see output indicating that the server is running on `http://127.0.0.1:5000`.*

### Step 2: Open the Frontend
Since the frontend is built with vanilla web technologies, you do not need a frontend build server. 
Simply open the `index.html` file in your favorite web browser (e.g., double-click the file in your file explorer, or drag and drop it into Google Chrome).

### Step 3: Start Chatting
Type a message in the chat box at the bottom of the screen (e.g., *"I need some motivation today"*) and watch the AI fetch a custom quote for you!

---

## 📂 Project Structure

- `index.html`: The main user interface and layout.
- `style.css`: All styling, animations, and dark mode logic.
- `script.js`: Handles frontend logic, chat history (`localStorage`), and sends POST requests to the Python backend.
- `app.py`: The Python Flask backend that securely contacts the Gemini API.
- `requirements.txt`: Python dependencies needed to run the server.
- `.env`: Environment file containing your private API key.
