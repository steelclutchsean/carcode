'use client';

import { useState, useEffect } from 'react';
import { Download, Check, X, RotateCcw, Trophy, TrendingUp } from 'lucide-react';

interface QuizQuestion {
  question: string;
  type: 'multiple_choice' | 'true_false';
  options?: string[];
  correctAnswer: string;
  explanation: string;
}

interface QuizViewProps {
  questions: QuizQuestion[];
  userId: string;
  contentId: string;
}

interface AttemptStats {
  bestScore: number;
  averageScore: number;
  totalAttempts: number;
}

export function QuizView({ questions, userId, contentId }: QuizViewProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [showResults, setShowResults] = useState(false);
  const [quizStarted, setQuizStarted] = useState(false);
  const [attemptStats, setAttemptStats] = useState<AttemptStats | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const currentQuestion = questions[currentQuestionIndex];
  const totalQuestions = questions.length;
  const isLastQuestion = currentQuestionIndex === totalQuestions - 1;
  const hasAnswered = userAnswers[currentQuestionIndex] !== undefined;

  // Fetch previous attempts on mount
  useEffect(() => {
    const fetchAttempts = async () => {
      try {
        const response = await fetch(`/api/quiz/attempt?contentId=${contentId}`);
        if (response.ok) {
          const data = await response.json();
          setAttemptStats({
            bestScore: data.bestScore,
            averageScore: data.averageScore,
            totalAttempts: data.totalAttempts,
          });
        }
      } catch (error) {
        console.error('Failed to fetch quiz attempts:', error);
      }
    };

    fetchAttempts();
  }, [contentId]);

  const selectAnswer = (answer: string) => {
    setUserAnswers((prev) => ({
      ...prev,
      [currentQuestionIndex]: answer,
    }));
  };

  const nextQuestion = () => {
    if (isLastQuestion) {
      submitQuiz();
    } else {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const previousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const submitQuiz = async () => {
    setIsSaving(true);
    const score = calculateScore();

    try {
      // Save quiz attempt to database
      const response = await fetch('/api/quiz/attempt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentId,
          score: score.correct,
          totalQuestions: score.total,
          answers: userAnswers,
        }),
      });

      if (response.ok) {
        // Update stats
        setAttemptStats((prev) => {
          const newTotalAttempts = (prev?.totalAttempts || 0) + 1;
          const newBestScore = Math.max(prev?.bestScore || 0, score.correct);
          const newAverageScore = prev
            ? Math.round(
                ((prev.averageScore * prev.totalAttempts + score.correct) / newTotalAttempts)
              )
            : score.correct;

          return {
            bestScore: newBestScore,
            averageScore: newAverageScore,
            totalAttempts: newTotalAttempts,
          };
        });
      }
    } catch (error) {
      console.error('Failed to save quiz attempt:', error);
    } finally {
      setIsSaving(false);
      setShowResults(true);
    }
  };

  const restartQuiz = () => {
    setCurrentQuestionIndex(0);
    setUserAnswers({});
    setShowResults(false);
    setQuizStarted(false);
  };

  const calculateScore = () => {
    let correct = 0;
    questions.forEach((q, idx) => {
      if (userAnswers[idx] === q.correctAnswer) {
        correct++;
      }
    });
    return { correct, total: totalQuestions, percentage: (correct / totalQuestions) * 100 };
  };

  const score = calculateScore();

  const downloadQuiz = () => {
    const text = questions
      .map((q, idx) => {
        let str = `${idx + 1}. ${q.question}\n`;
        if (q.options) {
          str += q.options.join('\n') + '\n';
        }
        str += `Correct Answer: ${q.correctAnswer}\n`;
        str += `Explanation: ${q.explanation}\n\n`;
        return str;
      })
      .join('');

    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'quiz.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Start screen
  if (!quizStarted) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Quiz Questions</h2>
          <button onClick={downloadQuiz} className="glass-button text-sm">
            <Download className="w-4 h-4 inline mr-2" />
            Download
          </button>
        </div>

        <div className="text-center py-12 space-y-6">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-glass-400 flex items-center justify-center mx-auto">
            <Trophy className="w-10 h-10 text-white" />
          </div>
          <div>
            <h3 className="text-3xl font-bold mb-2">Ready to test your knowledge?</h3>
            <p className="text-foreground/60 text-lg">
              {totalQuestions} questions • Multiple choice and True/False
            </p>
          </div>

          {attemptStats && attemptStats.totalAttempts > 0 && (
            <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto">
              <div className="glass-card p-4">
                <div className="text-2xl font-bold gradient-text">{attemptStats.totalAttempts}</div>
                <div className="text-sm text-foreground/60">Attempts</div>
              </div>
              <div className="glass-card p-4">
                <div className="text-2xl font-bold gradient-text">
                  {Math.round((attemptStats.bestScore / totalQuestions) * 100)}%
                </div>
                <div className="text-sm text-foreground/60">Best Score</div>
              </div>
              <div className="glass-card p-4">
                <div className="text-2xl font-bold gradient-text">
                  {Math.round((attemptStats.averageScore / totalQuestions) * 100)}%
                </div>
                <div className="text-sm text-foreground/60">Average</div>
              </div>
            </div>
          )}

          <button
            onClick={() => setQuizStarted(true)}
            className="glass-button bg-gradient-to-r from-primary to-glass-400 text-white font-semibold px-8 py-4 text-lg"
          >
            {attemptStats && attemptStats.totalAttempts > 0 ? 'Try Again' : 'Start Quiz'}
          </button>
        </div>
      </div>
    );
  }

  // Results screen
  if (showResults) {
    return (
      <div className="space-y-6">
        <div className="text-center py-8 space-y-6">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-glass-400 flex items-center justify-center mx-auto">
            <Trophy className="w-12 h-12 text-white" />
          </div>
          <div>
            <h3 className="text-3xl font-bold mb-2">Quiz Complete!</h3>
            <p className="text-5xl font-bold gradient-text my-4">
              {score.percentage.toFixed(0)}%
            </p>
            <p className="text-foreground/60 text-lg">
              You got {score.correct} out of {score.total} questions correct
            </p>

            {attemptStats && attemptStats.totalAttempts > 0 && (
              <div className="mt-6 inline-flex items-center gap-2 glass-card px-4 py-2">
                <TrendingUp className="w-4 h-4 text-primary" />
                <span className="text-sm text-foreground/70">
                  {score.correct > attemptStats.bestScore
                    ? '🎉 New personal best!'
                    : score.correct === attemptStats.bestScore
                    ? 'Matched your best score!'
                    : `Best: ${Math.round((attemptStats.bestScore / totalQuestions) * 100)}%`}
                </span>
              </div>
            )}
          </div>

          {attemptStats && attemptStats.totalAttempts > 1 && (
            <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto">
              <div className="glass-card p-4">
                <div className="text-2xl font-bold gradient-text">{attemptStats.totalAttempts}</div>
                <div className="text-sm text-foreground/60">Total Attempts</div>
              </div>
              <div className="glass-card p-4">
                <div className="text-2xl font-bold gradient-text">
                  {Math.round((attemptStats.bestScore / totalQuestions) * 100)}%
                </div>
                <div className="text-sm text-foreground/60">Best</div>
              </div>
              <div className="glass-card p-4">
                <div className="text-2xl font-bold gradient-text">
                  {Math.round((attemptStats.averageScore / totalQuestions) * 100)}%
                </div>
                <div className="text-sm text-foreground/60">Average</div>
              </div>
            </div>
          )}

          <div className="flex gap-4 justify-center">
            <button
              onClick={restartQuiz}
              className="glass-button text-foreground/70 hover:text-foreground"
            >
              <RotateCcw className="w-5 h-5 inline mr-2" />
              Retake Quiz
            </button>
            <button
              onClick={() => setShowResults(false)}
              className="glass-button bg-gradient-to-r from-primary to-glass-400 text-white font-semibold"
            >
              Review Answers
            </button>
          </div>
        </div>

        {/* Review all answers */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold">Answer Review</h3>
          {questions.map((question, idx) => {
            const isCorrect = userAnswers[idx] === question.correctAnswer;
            return (
              <div key={idx} className="glass-card p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                      isCorrect
                        ? 'bg-green-500/20 text-green-600'
                        : 'bg-red-500/20 text-red-600'
                    }`}
                  >
                    {isCorrect ? <Check className="w-5 h-5" /> : <X className="w-5 h-5" />}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold mb-3">
                      {idx + 1}. {question.question}
                    </p>

                    {question.type === 'multiple_choice' && question.options && (
                      <div className="space-y-2 mb-3">
                        {question.options.map((option, optIdx) => {
                          const optionLetter = option.charAt(0);
                          const isUserAnswer = userAnswers[idx] === optionLetter;
                          const isCorrectAnswer = question.correctAnswer === optionLetter;

                          return (
                            <div
                              key={optIdx}
                              className={`p-3 rounded-lg border ${
                                isCorrectAnswer
                                  ? 'bg-green-500/10 border-green-500'
                                  : isUserAnswer
                                  ? 'bg-red-500/10 border-red-500'
                                  : 'border-white/10'
                              }`}
                            >
                              {option}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {question.type === 'true_false' && (
                      <div className="flex gap-2 mb-3">
                        {['True', 'False'].map((option) => {
                          const isUserAnswer = userAnswers[idx] === option;
                          const isCorrectAnswer = question.correctAnswer === option;

                          return (
                            <div
                              key={option}
                              className={`flex-1 p-3 rounded-lg border text-center ${
                                isCorrectAnswer
                                  ? 'bg-green-500/10 border-green-500'
                                  : isUserAnswer
                                  ? 'bg-red-500/10 border-red-500'
                                  : 'border-white/10'
                              }`}
                            >
                              {option}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div className="bg-glass-100/50 rounded-lg p-3">
                      <p className="text-sm">
                        <span className="font-semibold">Explanation:</span> {question.explanation}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Quiz taking interface
  return (
    <div className="space-y-6">
      {/* Progress bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-foreground/60">
            Question {currentQuestionIndex + 1} of {totalQuestions}
          </span>
          <span className="text-foreground/60">
            {Math.round(((currentQuestionIndex + 1) / totalQuestions) * 100)}% Complete
          </span>
        </div>
        <div className="w-full bg-glass-200 rounded-full h-2">
          <div
            className="bg-gradient-to-r from-primary to-glass-400 h-full rounded-full transition-all duration-300"
            style={{ width: `${((currentQuestionIndex + 1) / totalQuestions) * 100}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="glass-card p-8 space-y-6">
        <h3 className="text-2xl font-bold">{currentQuestion.question}</h3>

        {/* Multiple choice options */}
        {currentQuestion.type === 'multiple_choice' && currentQuestion.options && (
          <div className="space-y-3">
            {currentQuestion.options.map((option, idx) => {
              const optionLetter = option.charAt(0);
              const isSelected = userAnswers[currentQuestionIndex] === optionLetter;

              return (
                <button
                  key={idx}
                  onClick={() => selectAnswer(optionLetter)}
                  className={`w-full text-left p-5 rounded-xl border-2 transition-all ${
                    isSelected
                      ? 'border-primary bg-primary/10 scale-[1.02]'
                      : 'border-white/20 hover:border-primary/50 hover:bg-white/50'
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        )}

        {/* True/False options */}
        {currentQuestion.type === 'true_false' && (
          <div className="grid grid-cols-2 gap-4">
            {['True', 'False'].map((option) => {
              const isSelected = userAnswers[currentQuestionIndex] === option;

              return (
                <button
                  key={option}
                  onClick={() => selectAnswer(option)}
                  className={`p-6 rounded-xl border-2 font-semibold text-lg transition-all ${
                    isSelected
                      ? 'border-primary bg-primary/10 scale-[1.02]'
                      : 'border-white/20 hover:border-primary/50 hover:bg-white/50'
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex justify-between items-center">
        <button
          onClick={previousQuestion}
          disabled={currentQuestionIndex === 0}
          className="glass-button disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Previous
        </button>

        <div className="flex gap-2">
          {questions.map((_, idx) => (
            <div
              key={idx}
              className={`w-2 h-2 rounded-full ${
                userAnswers[idx] !== undefined
                  ? 'bg-primary'
                  : idx === currentQuestionIndex
                  ? 'bg-primary/50'
                  : 'bg-white/20'
              }`}
            />
          ))}
        </div>

        <button
          onClick={nextQuestion}
          disabled={!hasAnswered}
          className="glass-button bg-gradient-to-r from-primary to-glass-400 text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLastQuestion ? 'Submit Quiz' : 'Next'}
        </button>
      </div>
    </div>
  );
}
