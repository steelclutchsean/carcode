import { jsPDF } from 'jspdf';

const LINE_HEIGHT = 7;
const MAX_LINE_WIDTH = 180;
const PAGE_MARGIN = 20;

export function exportSummaryToPDF(title: string, summary: string) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Title
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('Document Summary', pageWidth / 2, 20, { align: 'center' });

  // Document title
  doc.setFontSize(14);
  doc.setFont('helvetica', 'normal');
  const titleLines = doc.splitTextToSize(title, MAX_LINE_WIDTH);
  doc.text(titleLines, PAGE_MARGIN, 35);

  // Summary content
  doc.setFontSize(11);
  let yPosition = 50;

  const contentLines = doc.splitTextToSize(summary, MAX_LINE_WIDTH);
  contentLines.forEach((line: string) => {
    if (yPosition > pageHeight - 20) {
      doc.addPage();
      yPosition = 20;
    }
    doc.text(line, PAGE_MARGIN, yPosition);
    yPosition += LINE_HEIGHT;
  });

  doc.save(`${title}-summary.pdf`);
}

export function exportInsightsToPDF(
  title: string,
  insights: Array<{ title: string; description: string; significance: string }>
) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Title
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('Key Insights', pageWidth / 2, 20, { align: 'center' });

  // Document title
  doc.setFontSize(14);
  doc.setFont('helvetica', 'normal');
  const titleLines = doc.splitTextToSize(title, MAX_LINE_WIDTH);
  doc.text(titleLines, PAGE_MARGIN, 35);

  let yPosition = 50;

  insights.forEach((insight, index) => {
    // Check if we need a new page
    if (yPosition > pageHeight - 60) {
      doc.addPage();
      yPosition = 20;
    }

    // Insight number and title
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text(`${index + 1}. ${insight.title}`, PAGE_MARGIN, yPosition);
    yPosition += 10;

    // Description
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    const descLines = doc.splitTextToSize(insight.description, MAX_LINE_WIDTH);
    descLines.forEach((line: string) => {
      if (yPosition > pageHeight - 20) {
        doc.addPage();
        yPosition = 20;
      }
      doc.text(line, PAGE_MARGIN, yPosition);
      yPosition += LINE_HEIGHT;
    });

    yPosition += 5;

    // Significance
    doc.setFont('helvetica', 'bold');
    doc.text('Why it matters:', PAGE_MARGIN, yPosition);
    yPosition += 7;

    doc.setFont('helvetica', 'normal');
    const sigLines = doc.splitTextToSize(insight.significance, MAX_LINE_WIDTH);
    sigLines.forEach((line: string) => {
      if (yPosition > pageHeight - 20) {
        doc.addPage();
        yPosition = 20;
      }
      doc.text(line, PAGE_MARGIN, yPosition);
      yPosition += LINE_HEIGHT;
    });

    yPosition += 10;
  });

  doc.save(`${title}-insights.pdf`);
}

export function exportTakeawaysToPDF(title: string, takeaways: string[]) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Title
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('Main Takeaways', pageWidth / 2, 20, { align: 'center' });

  // Document title
  doc.setFontSize(14);
  doc.setFont('helvetica', 'normal');
  const titleLines = doc.splitTextToSize(title, MAX_LINE_WIDTH);
  doc.text(titleLines, PAGE_MARGIN, 35);

  let yPosition = 50;

  doc.setFontSize(11);
  takeaways.forEach((takeaway, index) => {
    if (yPosition > pageHeight - 20) {
      doc.addPage();
      yPosition = 20;
    }

    const takeawayText = `${index + 1}. ${takeaway}`;
    const lines = doc.splitTextToSize(takeawayText, MAX_LINE_WIDTH);
    lines.forEach((line: string) => {
      if (yPosition > pageHeight - 20) {
        doc.addPage();
        yPosition = 20;
      }
      doc.text(line, PAGE_MARGIN, yPosition);
      yPosition += LINE_HEIGHT;
    });

    yPosition += 5;
  });

  doc.save(`${title}-takeaways.pdf`);
}

export function exportQuizToPDF(
  title: string,
  questions: Array<{
    question: string;
    type: string;
    options?: string[];
    correctAnswer: string;
    explanation: string;
  }>
) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Title
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('Quiz Questions', pageWidth / 2, 20, { align: 'center' });

  // Document title
  doc.setFontSize(14);
  doc.setFont('helvetica', 'normal');
  const titleLines = doc.splitTextToSize(title, MAX_LINE_WIDTH);
  doc.text(titleLines, PAGE_MARGIN, 35);

  let yPosition = 50;

  questions.forEach((q, index) => {
    // Check if we need a new page
    if (yPosition > pageHeight - 60) {
      doc.addPage();
      yPosition = 20;
    }

    // Question
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    const questionText = `Question ${index + 1}: ${q.question}`;
    const questionLines = doc.splitTextToSize(questionText, MAX_LINE_WIDTH);
    questionLines.forEach((line: string) => {
      if (yPosition > pageHeight - 20) {
        doc.addPage();
        yPosition = 20;
      }
      doc.text(line, PAGE_MARGIN, yPosition);
      yPosition += LINE_HEIGHT;
    });

    yPosition += 5;

    // Options
    if (q.options) {
      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      q.options.forEach((option) => {
        if (yPosition > pageHeight - 20) {
          doc.addPage();
          yPosition = 20;
        }
        doc.text(option, PAGE_MARGIN + 5, yPosition);
        yPosition += LINE_HEIGHT;
      });
      yPosition += 3;
    }

    // Answer
    doc.setFont('helvetica', 'bold');
    doc.text(`Answer: ${q.correctAnswer}`, PAGE_MARGIN, yPosition);
    yPosition += 7;

    // Explanation
    doc.setFont('helvetica', 'normal');
    const expLines = doc.splitTextToSize(q.explanation, MAX_LINE_WIDTH);
    expLines.forEach((line: string) => {
      if (yPosition > pageHeight - 20) {
        doc.addPage();
        yPosition = 20;
      }
      doc.text(line, PAGE_MARGIN, yPosition);
      yPosition += LINE_HEIGHT;
    });

    yPosition += 10;
  });

  doc.save(`${title}-quiz.pdf`);
}
