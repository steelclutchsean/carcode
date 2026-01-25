import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

const MODEL = 'claude-3-5-sonnet-20241022';

export interface GeneratedSummary {
  content: string;
}

export interface GeneratedInsights {
  insights: Array<{
    title: string;
    description: string;
    significance: string;
  }>;
}

export interface GeneratedTakeaways {
  takeaways: string[];
}

export interface QuizQuestion {
  question: string;
  type: 'multiple_choice' | 'true_false';
  options?: string[];
  correctAnswer: string;
  explanation: string;
}

export interface GeneratedQuiz {
  questions: QuizQuestion[];
}

export async function generateSummary(documentText: string): Promise<GeneratedSummary> {
  const prompt = `You are an expert educator creating SparkNotes-style summaries. Analyze this document and create a concise, well-structured summary that:

- Captures all main ideas and themes
- Uses clear section headings
- Highlights key concepts
- Is approximately 10-20% the length of the original
- Uses markdown formatting for better readability

Document:
${documentText}

Please provide a comprehensive summary in markdown format.`;

  const message = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 4096,
    temperature: 0.3,
    messages: [
      {
        role: 'user',
        content: prompt,
      },
    ],
  });

  const content = message.content[0];
  if (content.type !== 'text') {
    throw new Error('Unexpected response type from Claude');
  }

  return {
    content: content.text,
  };
}

export async function generateInsights(documentText: string): Promise<GeneratedInsights> {
  const prompt = `Analyze this document and extract 5-8 key insights that represent the most important concepts, themes, and ideas. For each insight:

- Provide a clear title
- Explain the insight in detail
- Describe why it's significant

Return the response as a JSON array with the following structure:
[
  {
    "title": "Insight title",
    "description": "Detailed explanation",
    "significance": "Why this matters"
  }
]

Document:
${documentText}

Respond with ONLY the JSON array, no additional text.`;

  const message = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 4096,
    temperature: 0.3,
    messages: [
      {
        role: 'user',
        content: prompt,
      },
    ],
  });

  const content = message.content[0];
  if (content.type !== 'text') {
    throw new Error('Unexpected response type from Claude');
  }

  try {
    const insights = JSON.parse(content.text);
    return { insights };
  } catch (error) {
    console.error('Failed to parse insights JSON:', error);
    throw new Error('Failed to generate insights');
  }
}

export async function generateTakeaways(documentText: string): Promise<GeneratedTakeaways> {
  const prompt = `Analyze this document and provide 5-8 main takeaways - actionable conclusions and key points that readers should remember. Focus on:

- Practical applications
- Important facts or principles
- Memorable concepts

Return the response as a JSON array of strings:
["Takeaway 1", "Takeaway 2", ...]

Document:
${documentText}

Respond with ONLY the JSON array, no additional text.`;

  const message = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 4096,
    temperature: 0.3,
    messages: [
      {
        role: 'user',
        content: prompt,
      },
    ],
  });

  const content = message.content[0];
  if (content.type !== 'text') {
    throw new Error('Unexpected response type from Claude');
  }

  try {
    const takeaways = JSON.parse(content.text);
    return { takeaways };
  } catch (error) {
    console.error('Failed to parse takeaways JSON:', error);
    throw new Error('Failed to generate takeaways');
  }
}

export async function generateQuiz(documentText: string): Promise<GeneratedQuiz> {
  const prompt = `Create a comprehensive quiz based on this document with:

- 12 multiple choice questions (each with 4 options labeled A, B, C, D)
- 5 true/false questions
- Mix of difficulty levels (easy, medium, hard)
- Include the correct answer and a brief explanation for each question

Return the response as a JSON array with the following structure:
[
  {
    "question": "Question text",
    "type": "multiple_choice",
    "options": ["A. Option 1", "B. Option 2", "C. Option 3", "D. Option 4"],
    "correctAnswer": "B",
    "explanation": "Brief explanation of the answer"
  },
  {
    "question": "Question text",
    "type": "true_false",
    "correctAnswer": "True",
    "explanation": "Brief explanation"
  }
]

Document:
${documentText}

Respond with ONLY the JSON array, no additional text.`;

  const message = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 4096,
    temperature: 0.5,
    messages: [
      {
        role: 'user',
        content: prompt,
      },
    ],
  });

  const content = message.content[0];
  if (content.type !== 'text') {
    throw new Error('Unexpected response type from Claude');
  }

  try {
    const questions = JSON.parse(content.text);
    return { questions };
  } catch (error) {
    console.error('Failed to parse quiz JSON:', error);
    throw new Error('Failed to generate quiz');
  }
}

export async function generateContent(
  documentText: string,
  contentTypes: {
    summary?: boolean;
    insights?: boolean;
    takeaways?: boolean;
    quiz?: boolean;
  }
) {
  const results: any = {};

  if (contentTypes.summary) {
    results.summary = await generateSummary(documentText);
  }

  if (contentTypes.insights) {
    results.insights = await generateInsights(documentText);
  }

  if (contentTypes.takeaways) {
    results.takeaways = await generateTakeaways(documentText);
  }

  if (contentTypes.quiz) {
    results.quiz = await generateQuiz(documentText);
  }

  return results;
}
