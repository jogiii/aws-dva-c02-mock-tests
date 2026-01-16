import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useTest } from '../context/TestContext';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  ArrowLeft,
  TrendingUp,
  Award,
  Target,
  Clock,
  Trash2,
} from 'lucide-react';
import './AnalysisPage.css';

const COLORS = ['#10b981', '#ef4444'];

export default function AnalysisPage() {
  const { testResults, mockTests, clearResults } = useTest();

  const stats = useMemo(() => {
    if (testResults.length === 0) return null;

    const totalAttempts = testResults.length;
    const passedAttempts = testResults.filter((r) => r.passed).length;
    const averageScore = Math.round(
      testResults.reduce((sum, r) => sum + r.score, 0) / totalAttempts
    );
    const averageTime = Math.round(
      testResults.reduce((sum, r) => sum + r.timeTaken, 0) / totalAttempts
    );
    const bestScore = Math.max(...testResults.map((r) => r.score));
    const worstScore = Math.min(...testResults.map((r) => r.score));

    return {
      totalAttempts,
      passedAttempts,
      averageScore,
      averageTime,
      bestScore,
      worstScore,
      passRate: Math.round((passedAttempts / totalAttempts) * 100),
    };
  }, [testResults]);

  const scoresByTest = useMemo(() => {
    return mockTests.map((test) => {
      const attempts = testResults.filter((r) => r.testId === test.id);
      const avgScore =
        attempts.length > 0
          ? Math.round(attempts.reduce((s, r) => s + r.score, 0) / attempts.length)
          : 0;
      const bestScore = attempts.length > 0 ? Math.max(...attempts.map((r) => r.score)) : 0;

      return {
        name: test.name.replace('Mock Test ', 'Test '),
        attempts: attempts.length,
        avgScore,
        bestScore,
        passingScore: test.passingScore,
      };
    });
  }, [testResults, mockTests]);

  const progressData = useMemo(() => {
    return testResults
      .slice(-10)
      .map((result, index) => ({
        attempt: index + 1,
        score: result.score,
        passingScore: 72,
        date: new Date(result.date).toLocaleDateString(),
      }));
  }, [testResults]);

  const pieData = useMemo(() => {
    if (!stats) return [];
    return [
      { name: 'Passed', value: stats.passedAttempts },
      { name: 'Failed', value: stats.totalAttempts - stats.passedAttempts },
    ];
  }, [stats]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  if (testResults.length === 0) {
    return (
      <div className="analysis-page">
        <header className="analysis-header">
          <Link to="/" className="back-link">
            <ArrowLeft size={20} />
            Back to Home
          </Link>
          <h1>Performance Analysis</h1>
        </header>
        <div className="no-data">
          <TrendingUp size={64} />
          <h2>No Data Yet</h2>
          <p>Complete some practice tests to see your performance analysis.</p>
          <Link to="/" className="btn btn-primary">
            Start a Test
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="analysis-page">
      <header className="analysis-header">
        <Link to="/" className="back-link">
          <ArrowLeft size={20} />
          Back to Home
        </Link>
        <h1>Performance Analysis</h1>
      </header>

      <section className="stats-overview">
        <div className="stat-card">
          <div className="stat-icon">
            <Target size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{stats.totalAttempts}</span>
            <span className="stat-label">Total Attempts</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon success">
            <Award size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{stats.passRate}%</span>
            <span className="stat-label">Pass Rate</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">
            <TrendingUp size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{stats.averageScore}%</span>
            <span className="stat-label">Avg Score</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">
            <Clock size={24} />
          </div>
          <div className="stat-content">
            <span className="stat-value">{formatTime(stats.averageTime)}</span>
            <span className="stat-label">Avg Time</span>
          </div>
        </div>
      </section>

      <div className="charts-grid">
        <section className="chart-section">
          <h2>Score Progress (Last 10 Attempts)</h2>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={progressData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="attempt" label={{ value: 'Attempt', position: 'bottom' }} />
                <YAxis domain={[0, 100]} label={{ value: 'Score %', angle: -90, position: 'left' }} />
                <Tooltip
                  formatter={(value, name) => [
                    `${value}%`,
                    name === 'score' ? 'Your Score' : 'Passing Score',
                  ]}
                  labelFormatter={(value) => `Attempt ${value}`}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#ff9900"
                  strokeWidth={2}
                  name="Your Score"
                  dot={{ fill: '#ff9900' }}
                />
                <Line
                  type="monotone"
                  dataKey="passingScore"
                  stroke="#ef4444"
                  strokeDasharray="5 5"
                  name="Passing Score"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="chart-section">
          <h2>Pass/Fail Distribution</h2>
          <div className="chart-container pie-container">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) =>
                    `${name} (${(percent * 100).toFixed(0)}%)`
                  }
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="chart-section full-width">
          <h2>Performance by Test</h2>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={scoresByTest}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <Bar dataKey="avgScore" fill="#ff9900" name="Average Score" />
                <Bar dataKey="bestScore" fill="#232f3e" name="Best Score" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <section className="recent-results">
        <h2>Recent Attempts</h2>
        <div className="results-table">
          <table>
            <thead>
              <tr>
                <th>Test</th>
                <th>Date</th>
                <th>Score</th>
                <th>Time</th>
                <th>Result</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {testResults
                .slice()
                .reverse()
                .slice(0, 10)
                .map((result) => (
                  <tr key={result.id}>
                    <td>{result.testName}</td>
                    <td>{new Date(result.date).toLocaleDateString()}</td>
                    <td className={result.passed ? 'text-success' : 'text-danger'}>
                      {result.score}%
                    </td>
                    <td>{formatTime(result.timeTaken)}</td>
                    <td>
                      <span
                        className={`badge ${result.passed ? 'badge-success' : 'badge-danger'}`}
                      >
                        {result.passed ? 'PASSED' : 'FAILED'}
                      </span>
                    </td>
                    <td>
                      <Link to={`/review/${result.id}`} className="link">
                        Review
                      </Link>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="score-breakdown">
        <h2>Score Statistics</h2>
        <div className="breakdown-cards">
          <div className="breakdown-card">
            <span className="breakdown-label">Best Score</span>
            <span className="breakdown-value success">{stats.bestScore}%</span>
          </div>
          <div className="breakdown-card">
            <span className="breakdown-label">Worst Score</span>
            <span className="breakdown-value danger">{stats.worstScore}%</span>
          </div>
          <div className="breakdown-card">
            <span className="breakdown-label">Tests Passed</span>
            <span className="breakdown-value">{stats.passedAttempts}</span>
          </div>
          <div className="breakdown-card">
            <span className="breakdown-label">Tests Failed</span>
            <span className="breakdown-value">
              {stats.totalAttempts - stats.passedAttempts}
            </span>
          </div>
        </div>
      </section>

      <section className="danger-zone">
        <h2>Danger Zone</h2>
        <p>Clear all your test history and start fresh.</p>
        <button className="btn btn-danger" onClick={() => {
          if (confirm('Are you sure you want to delete all test results? This cannot be undone.')) {
            clearResults();
          }
        }}>
          <Trash2 size={18} />
          Clear All Results
        </button>
      </section>
    </div>
  );
}

