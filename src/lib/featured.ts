export type FeaturedPoll = {
  id: string;
  question: string;
  options: string[];
  optionIcons?: string[];
};

export const FEATURED_POLLS: FeaturedPoll[] = [
  {
    id: "ai-usage-frequency",
    question: "How often do you use an AI assistant while coding?",
    options: ["Several times a day", "Daily", "Weekly", "Rarely", "Never"],
  },
  {
    id: "ai-leading-company",
    question: "Which company do you think is leading the AI race?",
    options: ["OpenAI", "Anthropic", "Google", "SpaceX", "Other"],
    optionIcons: [
      "/logos/openai.svg",
      "/logos/anthropic.svg",
      "/logos/google.svg",
      "/logos/spacex.svg",
      "/logos/other-ai.svg",
    ],
  },
  {
    id: "ai-main-task",
    question: "What do you mainly use AI for in your development work?",
    options: [
      "Writing new code",
      "Debugging",
      "Writing tests",
      "Docs and explanations",
      "Code review",
    ],
  },
  {
    id: "ai-tool-type",
    question: "Which kind of AI tool do you rely on most?",
    options: [
      "Inline completion in the editor",
      "Chat assistant",
      "Terminal or IDE agent",
      "None",
    ],
  },
  {
    id: "ai-agent-changes",
    question: "Do you let AI agents make multi-file changes in your codebase?",
    options: [
      "Yes, regularly",
      "Occasionally",
      "Tried it and stopped",
      "Never",
    ],
  },
  {
    id: "ai-code-trust",
    question: "How much AI-generated code do you merge without changes?",
    options: ["Most of it", "About half", "A little", "None"],
  },
  {
    id: "ai-productivity",
    question: "How has AI changed your productivity as a developer?",
    options: ["Much faster", "Somewhat faster", "No real change", "Slower"],
  },
];
