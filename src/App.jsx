import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { TestProvider } from './context/TestContext';
import Home from './pages/Home';
import TestPage from './pages/TestPage';
import ResultPage from './pages/ResultPage';
import ReviewPage from './pages/ReviewPage';
import AnalysisPage from './pages/AnalysisPage';
import './App.css';

function App() {
  return (
    <TestProvider>
      <Router>
        <div className="app">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/test/:testId" element={<TestPage />} />
            <Route path="/result/:resultId" element={<ResultPage />} />
            <Route path="/review/:resultId" element={<ReviewPage />} />
            <Route path="/analysis" element={<AnalysisPage />} />
          </Routes>
        </div>
      </Router>
    </TestProvider>
  );
}

export default App;

