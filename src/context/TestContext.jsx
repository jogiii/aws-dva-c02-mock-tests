import { createContext, useContext, useState, useEffect } from 'react';
import mockTestsData from '../data/mockTests.json';

const TestContext = createContext();

export function useTest() {
  return useContext(TestContext);
}

const STORAGE_KEY = 'aws-dva-c02-test-results';

export function TestProvider({ children }) {
  const [mockTests] = useState(mockTestsData.mockTests);
  const [currentTest, setCurrentTest] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [testResults, setTestResults] = useState([]);
  const [testStartTime, setTestStartTime] = useState(null);
  const [isTestInProgress, setIsTestInProgress] = useState(false);

  // Load test results from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setTestResults(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load test results:', e);
      }
    }
  }, []);

  // Save test results to localStorage
  useEffect(() => {
    if (testResults.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(testResults));
    }
  }, [testResults]);

  const startTest = (testId) => {
    const test = mockTests.find((t) => t.id === testId);
    if (test) {
      setCurrentTest(test);
      setCurrentQuestionIndex(0);
      setAnswers({});
      setTestStartTime(Date.now());
      setIsTestInProgress(true);
    }
  };

  const selectAnswer = (questionId, answerIndices) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: answerIndices,
    }));
  };

  const goToQuestion = (index) => {
    if (index >= 0 && index < currentTest?.questions.length) {
      setCurrentQuestionIndex(index);
    }
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < currentTest?.questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  const prevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const submitTest = () => {
    if (!currentTest) return null;

    const endTime = Date.now();
    const timeTaken = Math.floor((endTime - testStartTime) / 1000);

    let correctCount = 0;
    const questionResults = currentTest.questions.map((question) => {
      const userAnswer = answers[question.id] || [];
      const correctAnswer = question.correctAnswers;

      const isCorrect =
        userAnswer.length === correctAnswer.length &&
        userAnswer.every((ans) => correctAnswer.includes(ans));

      if (isCorrect) correctCount++;

      return {
        questionId: question.id,
        userAnswer,
        correctAnswer,
        isCorrect,
      };
    });

    const score = Math.round((correctCount / currentTest.questions.length) * 100);
    const passed = score >= currentTest.passingScore;

    const result = {
      id: Date.now(),
      testId: currentTest.id,
      testName: currentTest.name,
      date: new Date().toISOString(),
      totalQuestions: currentTest.questions.length,
      correctCount,
      score,
      passed,
      timeTaken,
      questionResults,
      answers: { ...answers },
    };

    setTestResults((prev) => [...prev, result]);
    setIsTestInProgress(false);

    return result;
  };

  const endTest = () => {
    setCurrentTest(null);
    setCurrentQuestionIndex(0);
    setAnswers({});
    setTestStartTime(null);
    setIsTestInProgress(false);
  };

  const getTestById = (testId) => {
    return mockTests.find((t) => t.id === testId);
  };

  const getResultById = (resultId) => {
    return testResults.find((r) => r.id === parseInt(resultId));
  };

  const clearResults = () => {
    setTestResults([]);
    localStorage.removeItem(STORAGE_KEY);
  };

  const value = {
    mockTests,
    totalQuestions: mockTestsData.totalQuestions,
    currentTest,
    currentQuestionIndex,
    answers,
    testResults,
    testStartTime,
    isTestInProgress,
    startTest,
    selectAnswer,
    goToQuestion,
    nextQuestion,
    prevQuestion,
    submitTest,
    endTest,
    getTestById,
    getResultById,
    clearResults,
  };

  return <TestContext.Provider value={value}>{children}</TestContext.Provider>;
}

