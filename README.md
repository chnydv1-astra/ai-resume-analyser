# AI Resume Analyser

> An AI-powered resume evaluation tool that transforms a PDF resume into structured, actionable feedback using automated document extraction and LLM-based analysis.

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react\&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite\&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss\&logoColor=white)](https://tailwindcss.com/)
[![PDF.js](https://img.shields.io/badge/PDF.js-5.4-FF0000)](https://mozilla.github.io/pdf.js/)
[![AI](https://img.shields.io/badge/AI-GPT--4o-412991?logo=openai\&logoColor=white)](https://openai.com/)

---

## Overview

**AI Resume Analyser** is a browser-based application designed to help candidates understand the strengths and weaknesses of their resumes through automated AI evaluation.

Instead of requiring a user to manually inspect a resume against a long list of hiring considerations, the application accepts a PDF resume, extracts its textual content, evaluates the document through an AI reviewer, and presents the resulting analysis through a structured interface.

The project focuses on a simple pipeline:

**Resume PDF → Text Extraction → Document Checks → AI Evaluation → Structured Results**

The application is intentionally lightweight: resume processing and PDF text extraction happen in the browser, while AI analysis is performed through the Puter AI interface.

---

## Why This Project?

A resume is more than a collection of qualifications. Its effectiveness depends on how clearly it communicates a candidate's experience, skills, achievements, structure, and professional positioning.

Traditional resume checking is often:

* Manual
* Time-consuming
* Inconsistent
* Difficult to repeat across multiple revisions
* Hard to interpret for someone without recruiting experience

This project explores how an LLM can act as an automated first-pass resume reviewer and convert an unstructured PDF document into understandable, actionable feedback.

---

## Key Features

### 📄 PDF Resume Upload

Users can upload a resume directly as a PDF.

The application validates the uploaded file before processing it and rejects unsupported file types.

### 🔎 Client-Side PDF Text Extraction

The application uses **PDF.js** to read the uploaded document and extract text from its pages directly in the browser.

The extracted text is then used as the input for downstream analysis.

### 🤖 AI-Powered Resume Review

The extracted resume content is passed to an AI reviewer through Puter AI.

The application uses a structured analysis prompt and requests a machine-readable response so that the result can be rendered consistently by the frontend.

### 📊 Structured Resume Scoring

The AI response is converted into structured application data and used to generate an overall resume evaluation.

The interface translates the score into an easy-to-understand result rather than exposing raw model output.

### 🧩 Resume Presence Checks

In addition to the LLM evaluation, the application performs document-level checks against the extracted resume text.

This provides a second layer of deterministic information alongside the AI-generated assessment.

### ⚡ Browser-Based Architecture

The project does not require a dedicated backend server for its primary resume-processing flow.

PDF extraction takes place in the browser, while AI interaction is handled through the Puter platform.

### 🔄 New Analysis Workflow

After an analysis is completed, users can reset the current document and begin a new analysis without restarting the application.

---

## How It Works

```text
                   ┌──────────────────┐
                   │   Resume PDF     │
                   └────────┬─────────┘
                            │
                            ▼
                 ┌─────────────────────┐
                 │   PDF.js Parser     │
                 │ Client-side extract │
                 │     PDF → Text      │
                 └─────────┬───────────┘
                           │
                ┌──────────┴───────────┐
                │                      │
                ▼                      ▼
       ┌────────────────┐    ┌────────────────────┐
       │ Presence /     │    │ AI Resume Review   │
       │ Document Checks│    │ Puter AI / GPT-4o  │
       └───────┬────────┘    └──────────┬─────────┘
               │                        │
               └────────────┬───────────┘
                            ▼
                 ┌─────────────────────┐
                 │ Structured Analysis │
                 │       Result        │
                 └──────────┬──────────┘
                            │
                            ▼
                 ┌─────────────────────┐
                 │  Results Dashboard  │
                 │ Score + Feedback    │
                 └─────────────────────┘
```

### Processing Flow

1. The user selects a PDF resume.
2. The application validates the uploaded file.
3. PDF.js loads the document in the browser.
4. Text is extracted page-by-page.
5. The extracted text is passed through deterministic resume-presence checks.
6. The text is inserted into the resume-analysis prompt.
7. The application ensures the user is authenticated with Puter.
8. The resume is submitted to the AI model through Puter AI.
9. The model response is parsed into structured JSON.
10. The frontend renders the resulting evaluation.

---

## Technical Architecture

The current implementation is a client-side React application built with Vite.

### Frontend

* **React 19** — UI and application state
* **Vite 7** — development server and production build tooling
* **Tailwind CSS 4** — styling infrastructure
* **JavaScript / JSX** — application implementation

### Document Processing

* **PDF.js** — browser-based PDF parsing and text extraction

### AI Layer

* **Puter AI** — AI service interface
* **GPT-4o** — configured model for resume evaluation

### Development Tooling

* **ESLint** — code-quality and linting support
* **npm** — dependency management

The dependency configuration currently includes React, React DOM, Tailwind CSS, PDF.js, Vite, and the associated ESLint tooling.

---

## Project Structure

```text
ai-resume-analyser/
│
├── AI-Resume-Analyser/
│   ├── public/
│   │
│   ├── src/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── constant.js
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   └── eslint.config.js
│
├── ai resume analyser demo vid.mp4
├── package.json
└── package-lock.json
```

The main application source is contained in `AI-Resume-Analyser/src`, with `App.jsx` implementing the primary upload, extraction, AI-analysis, and result-rendering flow.

---

## Getting Started

### Prerequisites

Make sure the following are installed:

* Node.js
* npm
* A modern browser with JavaScript enabled

### 1. Clone the repository

```bash
git clone https://github.com/chnydv1-astra/ai-resume-analyser.git
cd ai-resume-analyser
```

### 2. Enter the application directory

```bash
cd AI-Resume-Analyser
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

Vite will provide a local development URL in the terminal.

Open that URL in a browser and upload a PDF resume.

---

## Production Build

To create an optimized production build:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

To run the project's linting configuration:

```bash
npm run lint
```

These scripts are defined in the application's `package.json`.

---

## AI Analysis Pipeline

The AI analysis is deliberately separated into stages rather than directly displaying raw model output.

### 1. Document Extraction

PDF.js loads the uploaded PDF and extracts text from each page.

```text
PDF
 ↓
PDF.js
 ↓
Page text
 ↓
Combined resume text
```

### 2. Deterministic Checks

The extracted text is also passed through application-defined checks to identify the presence of expected resume information.

This provides deterministic signals that do not depend entirely on the language model.

### 3. LLM Evaluation

The extracted document text is inserted into the application's analysis prompt and sent to the configured AI model.

The current implementation uses:

```text
GPT-4o
```

through Puter AI.

### 4. Structured Response Parsing

Because LLM responses are not inherently guaranteed to be valid application data, the application attempts to isolate a JSON object from the response and parse it before displaying the result.

Invalid responses are rejected instead of being silently rendered as valid analysis.

---

## Design Decisions

### Client-Side PDF Processing

PDF extraction is performed in the browser rather than requiring an application server solely for document parsing.

**Benefits:**

* Reduced backend infrastructure
* Simple deployment model
* Immediate document processing
* Less application-side data movement

### Structured AI Output

The application does not simply display a paragraph generated by the model.

Instead, it expects structured information that can be interpreted by the frontend.

This makes the AI output easier to visualize, validate, and extend.

### AI Readiness Detection

The interface waits until the Puter AI interface is available before enabling resume analysis.

This avoids allowing users to initiate an analysis before the required AI functionality is ready.

---

## Limitations

This project should be viewed as an **AI-assisted resume review tool**, not as a replacement for professional recruiters or commercial ATS platforms.

### Current limitations include:

* PDF text extraction depends on the PDF containing machine-readable text.
* Image-only/scanned resumes may not produce useful extracted text without an OCR layer.
* AI-generated evaluations can contain inaccuracies or subjective judgments.
* The score should be interpreted as an analytical aid rather than an objective hiring probability.
* The current implementation evaluates the resume itself; job-specific semantic matching can be developed further.
* The quality of the analysis depends partly on the quality and structure of the extracted document text.

These limitations are important because an AI-generated score should not be presented as an authoritative measure of candidate quality.

---

## Future Development

The project provides a foundation for a more comprehensive career-document intelligence platform.

Potential improvements include:

### 🎯 Job Description Matching

Allow users to provide a target job description and calculate how closely the resume aligns with that specific role.

```text
Resume
   +
Job Description
   ↓
Role-specific Analysis
   ↓
Match Score
   ↓
Missing Skills / Keywords
   ↓
Recommended Improvements
```

### 🧠 Semantic Skill Matching

Move beyond simple keyword presence and evaluate semantic relationships between:

* Candidate experience
* Required skills
* Job responsibilities
* Technologies
* Qualifications

### 📝 AI-Assisted Resume Rewriting

Generate targeted improvement suggestions for weak sections while preserving the candidate's factual information.

### 📄 OCR Support

Add OCR processing for scanned or image-based resumes.

### 📚 Resume Version History

Allow users to maintain multiple resume versions and compare their analysis over time.

### 📈 Improvement Tracking

Track how a resume's evaluation changes after revisions.

### 🔐 Privacy-Oriented Processing

Provide clearer controls and documentation around document retention, processing, and third-party AI services.

### 🧪 Evaluation Framework

Introduce a benchmark dataset and repeatable evaluation methodology to measure:

* Extraction quality
* Section detection accuracy
* Skill identification
* Job-match consistency
* AI scoring consistency

This would make the project substantially stronger from a research and engineering evaluation perspective.

---

## Security & Privacy Considerations

Resumes commonly contain sensitive personal information such as:

* Contact information
* Employment history
* Education history
* Skills
* Project information

Users should therefore avoid uploading documents containing information they are not comfortable processing through the configured third-party AI infrastructure.

The application should not be interpreted as providing guaranteed private or confidential document processing unless such guarantees are explicitly implemented and documented.

---

## Development Philosophy

The project follows a simple principle:

> **Turn an unstructured resume into structured, understandable feedback without making the user manually interpret an AI response.**

The value of the application is therefore not only in calling an AI model, but in building the surrounding pipeline:

```text
Input validation
      ↓
Document extraction
      ↓
Deterministic checks
      ↓
AI reasoning
      ↓
Structured response
      ↓
Human-readable feedback
```

This separation also makes the system easier to extend with additional analysis modules in the future.

---

## Roadmap

* [x] PDF resume upload
* [x] Client-side PDF text extraction
* [x] Resume presence checks
* [x] AI-based resume analysis
* [x] Structured AI response parsing
* [x] Resume scoring interface
* [x] New-analysis workflow
* [ ] Job-description matching
* [ ] Semantic skill matching
* [ ] OCR support
* [ ] Resume version comparison
* [ ] AI-assisted rewriting
* [ ] Evaluation benchmark
* [ ] Automated testing
* [ ] Improved error handling
* [ ] Accessibility improvements

---

## Demo

A demonstration video is included in the repository:

```text
ai resume analyser demo vid.mp4
```

For a stronger GitHub presentation, screenshots of the following states are recommended:

1. Resume upload screen
2. Analysis/loading state
3. Overall score
4. Detailed analysis
5. Resume presence checks

---

## Contributing

Contributions are welcome.

If you would like to improve the project:

```bash
# Fork the repository

# Create a feature branch
git checkout -b feature/your-feature

# Make your changes

# Run linting
npm run lint

# Verify the production build
npm run build

# Commit your changes
git commit -m "feat: describe your change"

# Push your branch
git push origin feature/your-feature
```

Then open a pull request describing:

* What changed
* Why it was needed
* How it was tested
* Any limitations or follow-up work

---

## License

This project is built under MIT License.

---

## Project Status

**Status: Active Development**

This project is currently a functional prototype / early-stage application. The core workflow — PDF upload, text extraction, AI evaluation, structured result parsing, and result presentation — is implemented, while several capabilities such as job-specific matching, OCR, automated evaluation, and deeper resume intelligence remain opportunities for future development.

---

## Author

**chnydv1-astra**

Repository:

https://github.com/chnydv1-astra/ai-resume-analyser

---

## Acknowledgements

This project builds upon several open-source and platform technologies:

* [React](https://react.dev/)
* [Vite](https://vite.dev/)
* [Tailwind CSS](https://tailwindcss.com/)
* [PDF.js](https://mozilla.github.io/pdf.js/)
* [Puter](https://puter.com/)

---

## ⭐ If You Find This Useful

If this project helped you or you found the approach interesting, consider giving the repository a ⭐ and opening an issue with feedback or ideas for improvement.
