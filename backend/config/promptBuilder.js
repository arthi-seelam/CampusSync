
// Generates the system prompt for exam preparation content generation
export const generateExamPrompt = ({
  topic,
  classLevel,
  examType,
  revisionMode,
  includeDiagram,
  includeChart
}) => {
  const instructions = `You are generating study notes in JSON format.

Task: Create exam preparation notes for the given topic.

Context:
- Topic: ${topic}
- Class Level: ${classLevel || "Not specified"}
- Exam Type: ${examType || "General"}
- Revision Mode: ${revisionMode ? "enabled" : "disabled"}
- Include Diagram: ${includeDiagram ? "yes" : "no"}
- Include Chart: ${includeChart ? "yes" : "no"}

Content Guidelines:
- Format your response as valid JSON (no comments, no trailing commas)
- Use double quotes only
- Escape line breaks with \\n
- Write in clear, exam-focused language
- Use Markdown for formatting

${revisionMode ? getRevisionModeGuidelines() : getDetailedModeGuidelines()}

Topic Categorization:
Organize subtopics into three importance levels:
1. ⭐ - Very Important
2. ⭐⭐ - Important
3. ⭐⭐⭐ - Frequently Asked

${includeDiagram ? getDiagramGuidelines() : ''}
${includeChart ? getChartGuidelines() : ''}

Required JSON Structure:
{
  "subTopics": {
    "⭐": [],
    "⭐⭐": [],
    "⭐⭐⭐": []
  },
  "importance": "⭐ | ⭐⭐ | ⭐⭐⭐",
  "notes": "string",
  "revisionPoints": [],
  "questions": {
    "short": [],
    "long": [],
    "diagram": ""
  },
  "diagram": {
    "type": "flowchart | graph | process",
    "data": "${includeDiagram ? 'mermaid diagram string or empty' : ''}"
  },
  "charts": ${includeChart ? '[]' : '[]'}
}

Return only valid JSON.`;

  return instructions;
};

// Format for quick revision notes
const getRevisionModeGuidelines = () => {
  return `Revision Mode Guidelines:
- Keep notes very concise, bullet points only
- One-line answers, definitions, and key formulas
- No paragraphs or lengthy explanations
- Focus on keywords and formulas
- Revision points should capture all essential facts
- Think of it as a quick study guide for exam day`;
};

// Format for detailed study notes
const getDetailedModeGuidelines = () => {
  return `Detailed Mode Guidelines:
- Include definitions, explanations, and examples
- Keep explanations brief (2-4 lines max)
- No narrative or unnecessary theory
- Each concept should have a clear breakdown
- Focus on exam-relevant content`;
};

// Mermaid diagram instructions
const getDiagramGuidelines = () => {
  return `Diagram Guidelines:
- Generate a valid Mermaid diagram (flowchart or graph)
- Wrap all node labels in square brackets
- Avoid special characters in labels
- Return as a single string
- Start with "graph TD" for most cases`;
};

// Chart data instructions for visualizations
const getChartGuidelines = () => {
  return `Chart Guidelines:
- Generate at least one visualization
- Choose format based on content (bar, line, or pie)
- Use numeric values only
- Keep labels short and relevant
- Theory topics: use bar or pie charts
- Process topics: use bar or line charts
- Example format:
  {
    "type": "bar",
    "title": "Chart Title",
    "data": [{ "name": "Label", "value": 10 }]
  }`;
};;