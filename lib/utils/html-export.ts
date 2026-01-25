/**
 * HTML Export Utilities
 * Generates styled HTML documents for content export
 */

const getBaseStyles = () => `
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;
      line-height: 1.6;
      color: #1a1a1a;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 2rem;
      min-height: 100vh;
    }

    .container {
      max-width: 900px;
      margin: 0 auto;
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(10px);
      border-radius: 20px;
      padding: 3rem;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    }

    .header {
      border-bottom: 3px solid #667eea;
      padding-bottom: 1.5rem;
      margin-bottom: 2rem;
    }

    h1 {
      font-size: 2.5rem;
      font-weight: 800;
      color: #667eea;
      margin-bottom: 0.5rem;
    }

    .subtitle {
      font-size: 1.25rem;
      color: #666;
      font-weight: 500;
    }

    h2 {
      font-size: 1.75rem;
      font-weight: 700;
      color: #764ba2;
      margin: 2rem 0 1rem 0;
    }

    h3 {
      font-size: 1.35rem;
      font-weight: 600;
      color: #667eea;
      margin: 1.5rem 0 0.75rem 0;
    }

    p {
      margin-bottom: 1rem;
      color: #333;
    }

    .insight-card, .takeaway-card, .question-card {
      background: linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%);
      border-left: 4px solid #667eea;
      border-radius: 12px;
      padding: 1.5rem;
      margin-bottom: 1.5rem;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
    }

    .insight-number, .takeaway-number, .question-number {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border-radius: 50%;
      font-weight: 700;
      font-size: 1.1rem;
      margin-right: 1rem;
      flex-shrink: 0;
    }

    .insight-title {
      font-size: 1.5rem;
      font-weight: 700;
      color: #667eea;
      margin-bottom: 0.75rem;
      display: flex;
      align-items: center;
    }

    .insight-description {
      color: #444;
      margin-bottom: 1rem;
      line-height: 1.7;
    }

    .significance {
      background: rgba(102, 126, 234, 0.1);
      border-radius: 8px;
      padding: 1rem;
      margin-top: 1rem;
    }

    .significance-label {
      font-weight: 700;
      color: #764ba2;
      margin-bottom: 0.5rem;
    }

    .takeaway-item {
      display: flex;
      align-items: flex-start;
      margin-bottom: 1.5rem;
    }

    .takeaway-content {
      flex: 1;
      color: #333;
      line-height: 1.7;
    }

    .quiz-options {
      margin: 1rem 0;
      padding-left: 1rem;
    }

    .quiz-option {
      padding: 0.75rem;
      margin: 0.5rem 0;
      background: rgba(255, 255, 255, 0.7);
      border-radius: 8px;
      border-left: 3px solid #ddd;
    }

    .quiz-answer {
      background: rgba(102, 126, 234, 0.15);
      border-radius: 8px;
      padding: 1rem;
      margin-top: 1rem;
    }

    .answer-label {
      font-weight: 700;
      color: #667eea;
      margin-bottom: 0.5rem;
    }

    .footer {
      margin-top: 3rem;
      padding-top: 2rem;
      border-top: 2px solid #eee;
      text-align: center;
      color: #999;
      font-size: 0.9rem;
    }

    .watermark {
      margin-top: 1rem;
      font-weight: 600;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    @media print {
      body {
        background: white;
        padding: 0;
      }

      .container {
        box-shadow: none;
        background: white;
      }
    }
  </style>
`;

export function exportSummaryToHTML(title: string, summary: string): string {
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} - Summary</title>
  ${getBaseStyles()}
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>📚 Document Summary</h1>
      <div class="subtitle">${title}</div>
    </div>

    <div class="content">
      ${summary.split('\n').map(para => `<p>${para}</p>`).join('')}
    </div>

    <div class="footer">
      <p>Generated on ${new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })}</p>
      <p class="watermark">StudyStream</p>
    </div>
  </div>
</body>
</html>
  `;

  return html;
}

export function exportInsightsToHTML(
  title: string,
  insights: Array<{ title: string; description: string; significance: string }>
): string {
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} - Key Insights</title>
  ${getBaseStyles()}
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>💡 Key Insights</h1>
      <div class="subtitle">${title}</div>
    </div>

    <div class="content">
      ${insights
        .map(
          (insight, index) => `
        <div class="insight-card">
          <div class="insight-title">
            <span class="insight-number">${index + 1}</span>
            <span>${insight.title}</span>
          </div>
          <div class="insight-description">${insight.description}</div>
          <div class="significance">
            <div class="significance-label">Why it matters:</div>
            <p>${insight.significance}</p>
          </div>
        </div>
      `
        )
        .join('')}
    </div>

    <div class="footer">
      <p>Generated on ${new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })}</p>
      <p class="watermark">StudyStream</p>
    </div>
  </div>
</body>
</html>
  `;

  return html;
}

export function exportTakeawaysToHTML(title: string, takeaways: string[]): string {
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} - Main Takeaways</title>
  ${getBaseStyles()}
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🎯 Main Takeaways</h1>
      <div class="subtitle">${title}</div>
    </div>

    <div class="content">
      ${takeaways
        .map(
          (takeaway, index) => `
        <div class="takeaway-item">
          <span class="takeaway-number">${index + 1}</span>
          <div class="takeaway-content">${takeaway}</div>
        </div>
      `
        )
        .join('')}
    </div>

    <div class="footer">
      <p>Generated on ${new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })}</p>
      <p class="watermark">StudyStream</p>
    </div>
  </div>
</body>
</html>
  `;

  return html;
}

export function exportQuizToHTML(
  title: string,
  questions: Array<{
    question: string;
    type: string;
    options?: string[];
    correctAnswer: string;
    explanation: string;
  }>
): string {
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} - Quiz</title>
  ${getBaseStyles()}
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🏆 Quiz Questions</h1>
      <div class="subtitle">${title}</div>
    </div>

    <div class="content">
      ${questions
        .map(
          (q, index) => `
        <div class="question-card">
          <div class="insight-title">
            <span class="question-number">${index + 1}</span>
            <span>Question ${index + 1}</span>
          </div>
          <p><strong>${q.question}</strong></p>

          ${
            q.options
              ? `
            <div class="quiz-options">
              ${q.options.map(opt => `<div class="quiz-option">${opt}</div>`).join('')}
            </div>
          `
              : ''
          }

          <div class="quiz-answer">
            <div class="answer-label">Answer: ${q.correctAnswer}</div>
            <p>${q.explanation}</p>
          </div>
        </div>
      `
        )
        .join('')}
    </div>

    <div class="footer">
      <p>Generated on ${new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })}</p>
      <p class="watermark">StudyStream</p>
    </div>
  </div>
</body>
</html>
  `;

  return html;
}

/**
 * Download HTML content as a file
 */
export function downloadHTML(html: string, filename: string) {
  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
