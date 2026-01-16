# AWS DVA-C02 Practice Test Simulator

A React-based mock test application for AWS Developer Associate (DVA-C02) certification exam preparation.

## Screenshots

### Home Page
View available mock tests and track your progress with statistics.

![Home Page](screenshots/home.png)

### Test Page
Take mock tests with a timed interface and easy navigation between questions.

![Test Page](screenshots/test.png)

### Performance Analysis
Comprehensive analytics with charts showing your score progress, pass/fail distribution, and performance by test.

![Analysis Page 1](screenshots/analysis-1.png)

![Analysis Page 2](screenshots/analysis-2.png)

## Features

- **6 Mock Tests**: 387 questions divided into 6 unique mock tests (no questions repeated across tests)
- **Timed Tests**: 65 minutes per test, matching the real exam duration
- **Progress Tracking**: Save and view your test history
- **Answer Review**: Review each question with correct/incorrect answer highlighting
- **Performance Analysis**: Charts and statistics to track your progress
- **Mobile Responsive**: Works on desktop and mobile devices

## Question Distribution

| Mock Test | Questions |
|-----------|-----------|
| Test 1    | 65        |
| Test 2    | 65        |
| Test 3    | 65        |
| Test 4    | 64        |
| Test 5    | 64        |
| Test 6    | 64        |
| **Total** | **387**   |

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

The built files will be in the `dist` folder.

## Usage

1. **Home Page**: View available mock tests and your progress
2. **Take a Test**: Click "Start Test" on any mock test card
3. **Answer Questions**: Select answers and navigate between questions
4. **Submit Test**: Click "Submit Test" when finished or when time runs out
5. **View Results**: See your score and pass/fail status
6. **Review Answers**: Go through each question to see correct answers
7. **Analysis Page**: View detailed performance statistics and charts

## Technologies Used

- **React 19** - UI Framework
- **Vite** - Build tool
- **React Router** - Navigation
- **Recharts** - Charts and visualizations
- **Lucide React** - Icons
- **LocalStorage** - Persist test results

## Data Source

Questions are sourced from: [Ditectrev AWS DVA-C02 Practice Tests](https://github.com/Ditectrev/Amazon-Web-Services-AWS-Developer-Associate-DVA-C02-Practice-Tests-Exams-Questions-Answers)

## Exam Information

- **Exam Code**: DVA-C02
- **Passing Score**: 72%
- **Duration**: 65 minutes (per test)
- **Question Types**: Single and multiple choice

## License

This project is for educational purposes only.

