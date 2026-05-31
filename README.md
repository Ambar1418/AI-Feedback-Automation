# AI Feedback Automation using n8n, Groq AI, Gmail & Google Sheets

## Overview

An AI-powered customer feedback automation workflow built using n8n Cloud.

The system automatically collects customer feedback through a public form, analyzes sentiment using Groq AI, sends personalized email responses, and stores all responses in Google Sheets.

---

## Features

✅ **Public Feedback Form**

✅ **AI Sentiment Analysis** using Groq LLM

✅ **Automatic Classification**:
- Positive Feedback
- Negative Feedback

✅ **Automated Email Responses**

✅ **Google Sheets Data Storage**

✅ **Fully Automated Workflow**

---

## Workflow Architecture

```text
Form Submission
↓
Groq AI Agent
↓
Sentiment Analysis
↓
IF Node
↙           ↘
Positive    Negative
↓             ↓
Thank You    Apology Email
Email        Email
↓             ↓
Google Sheet Google Sheet
```

---

## Technologies Used

- **n8n Cloud**
- **Groq API** (Model: `llama-3.3-70b-versatile`)
- **Gmail API**
- **Google Sheets**
- **AI Agent (LangChain-based)**
- **Conditional Logic (IF Node)**

---

## How It Works

### Step 1: User Submits Feedback
The user fills out the form with:
- **Name**
- **Email**
- **Feedback**

through the n8n Form Trigger.

### Step 2: AI Analysis
Groq AI analyzes the feedback and returns:
- `Positive`
- or
- `Negative`

### Step 3: Conditional Routing
The IF node checks the sentiment output from the AI.
- **Positive Feedback**: Customer receives a thank-you email.
- **Negative Feedback**: Customer receives an apology email.

### Step 4: Data Storage
The following details are automatically stored in Google Sheets:
- Name
- Email
- Feedback
- Sentiment

---

## Example

**Input:**
- **Name:** Rahul
- **Email:** rahul@gmail.com
- **Feedback:** Excellent service and support.

**AI Output:**
- `Positive`

**Action:**
- Thank-you email sent
- Data saved in Google Sheets

---

## Web Simulator & Dashboard

To visualize this workflow in action, open `index.html` in any web browser. It features:
- An interactive feedback form.
- An animated live node path showing the n8n execution flow.
- A live mock Google Sheets display updating on submission.
- Real webhook mode support.

---

## Author

**Ambar Gupta**

GitHub: [Ambar1418](https://github.com/Ambar1418)
