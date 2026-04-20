const { GoogleGenAI } = require("@google/genai");
const { z } = require("zod");
const { zodToJsonSchema } = require("zod-to-json-schema");

const ai = new GoogleGenAI({
  apiKey: process.env.GEN_AI_API_KEY,
});

const interviewReportSchema = z.object({
  matchScore: z.number().min(0).max(100),

  technicalQuestions: z.array(
    z.object({
      question: z.string(),
      intention: z.string(),
      answer: z.string(),
    })
  ),

  behavioralQuestions: z.array(
    z.object({
      question: z.string(),
      intention: z.string(),
      answer: z.string(),
    })
  ),

  skillGaps: z.array(
    z.object({
      skill: z.string(),
      severity: z.enum(["low", "medium", "high"]),
    })
  ),

  preparationPlan: z.array(
    z.object({
      day: z.number(),
      focus: z.string(),
      tasks: z.array(z.string()),
    })
  ),

  title: z.string(),
});

function safeJsonParse(text) {
  try {
    return JSON.parse(text);
  } catch {
    throw new Error("AI returned invalid JSON");
  }
}

function isGarbageValue(value) {
  if (typeof value !== "string") return false;

  const v = value.trim().toLowerCase();

  return [
    "question",
    "intention",
    "answer",
    "skill",
    "severity",
    "day",
    "focus",
    "tasks",
    "low",
    "medium",
    "high",
    "not provided",
    "n/a",
    "unknown",
    "unknown question",
    "unknown skill",
    "general preparation",
  ].includes(v);
}

function cleanString(value) {
  if (typeof value !== "string") return "";
  return value.trim();
}

function normalizeQuestionArray(arr = []) {
  return arr
    .map((item) => {
      if (typeof item === "string") {
        const question = cleanString(item);

        return {
          question,
          intention: `This question checks the candidate's understanding of ${question}.`,
          answer: `A strong answer should clearly explain ${question} with concept, working, and example.`,
        };
      }

      const question = cleanString(item?.question);
      const intention = cleanString(item?.intention);
      const answer = cleanString(item?.answer);

      return {
        question,
        intention:
          intention ||
          `This question checks the candidate's understanding of ${question}.`,
        answer:
          answer ||
          `A strong answer should clearly explain ${question} with concept, working, and example.`,
      };
    })
    .filter((item) => {
      if (!item.question) return false;
      if (isGarbageValue(item.question)) return false;
      if (item.question.length < 10) return false;
      return true;
    });
}

function normalizeSkillGaps(arr = []) {
  return arr
    .map((item) => {
      if (typeof item === "string") {
        return {
          skill: cleanString(item),
          severity: "medium",
        };
      }

      let skill = cleanString(item?.skill);
      let severity = cleanString(item?.severity).toLowerCase();

      if (!["low", "medium", "high"].includes(severity)) {
        severity = "medium";
      }

      return { skill, severity };
    })
    .filter((item) => {
      if (!item.skill) return false;
      if (isGarbageValue(item.skill)) return false;
      if (item.skill.length < 3) return false;
      return true;
    });
}

function normalizePreparationPlan(arr = []) {
  return arr
    .map((item, index) => {
      if (typeof item === "string") {
        const focus = cleanString(item);

        return {
          day: index + 1,
          focus,
          tasks: [focus],
        };
      }

      const focus = cleanString(item?.focus);

      const tasks = Array.isArray(item?.tasks)
        ? item.tasks
            .map((task) => cleanString(String(task)))
            .filter((task) => task && !isGarbageValue(task))
        : [];

      return {
        day:
          typeof item?.day === "number" && !Number.isNaN(item.day)
            ? item.day
            : index + 1,
        focus,
        tasks: tasks.length ? tasks : focus ? [focus] : [],
      };
    })
    .filter((item) => {
      if (!item.focus) return false;
      if (isGarbageValue(item.focus)) return false;
      if (item.focus.length < 5) return false;
      if (!Array.isArray(item.tasks) || item.tasks.length === 0) return false;
      return true;
    })
    .slice(0, 5)
    .map((item, index) => ({
      ...item,
      day: index + 1,
    }));
}

function normalizeInterviewReport(data) {
  const technicalQuestions = normalizeQuestionArray(data?.technicalQuestions).slice(0, 5);
  const behavioralQuestions = normalizeQuestionArray(data?.behavioralQuestions).slice(0, 3);
  const skillGaps = normalizeSkillGaps(data?.skillGaps).slice(0, 3);
  const preparationPlan = normalizePreparationPlan(data?.preparationPlan);

  return {
    matchScore:
      typeof data?.matchScore === "number"
        ? Math.max(0, Math.min(100, data.matchScore))
        : 50,

    technicalQuestions,
    behavioralQuestions,
    skillGaps,
    preparationPlan,

    title:
      typeof data?.title === "string" && data.title.trim()
        ? data.title.trim()
        : "Interview Report",
  };
}

async function generateInterviewReport({
  resume = "",
  selfDescription = "",
  jobDescription = "",
}) {
  const prompt = `
Generate a structured interview report in valid JSON only.

Candidate Resume:
${resume}

Self Description:
${selfDescription}

Job Description:
${jobDescription}

Strict Instructions:
1. Return ONLY valid JSON.
2. Do not return markdown.
3. Do not wrap output in triple backticks.
4. Every field must contain meaningful real content.
5. Never use field names as values.
6. Do NOT output placeholder values such as:
   "question", "intention", "answer", "skill", "severity", "day", "focus", "tasks",
   "Not provided", "N/A", "Unknown", "General preparation".
7. Do not split one logical item into multiple objects.
8. Generate exactly 5 technicalQuestions.
9. Generate exactly 3 behavioralQuestions.
10. Generate exactly 3 skillGaps.
11. Generate exactly 5 preparationPlan items.
12. Each technicalQuestions item must be:
   {
     "question": "real interview question",
     "intention": "why interviewer asks it",
     "answer": "strong sample answer"
   }
13. Each behavioralQuestions item must be:
   {
     "question": "real behavioral question",
     "intention": "why interviewer asks it",
     "answer": "strong sample answer"
   }
14. Each skillGaps item must be:
   {
     "skill": "real missing skill",
     "severity": "low or medium or high"
   }
15. Each preparationPlan item must be:
   {
     "day": number,
     "focus": "real topic",
     "tasks": ["real task 1", "real task 2"]
   }
`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseJsonSchema: zodToJsonSchema(interviewReportSchema),
      },
    });

    const rawText = response.text;
    console.log("RAW AI RESPONSE:", rawText);

    const parsed = safeJsonParse(rawText);
    const normalized = normalizeInterviewReport(parsed);

    if (normalized.technicalQuestions.length < 5) {
      throw new Error("AI returned incomplete technicalQuestions");
    }

    if (normalized.behavioralQuestions.length < 3) {
      throw new Error("AI returned incomplete behavioralQuestions");
    }

    if (normalized.skillGaps.length < 3) {
      throw new Error("AI returned incomplete skillGaps");
    }

    if (normalized.preparationPlan.length < 5) {
      throw new Error("AI returned incomplete preparationPlan");
    }

    const validated = interviewReportSchema.parse(normalized);
    return validated;
  } catch (error) {
    console.error("AI SERVICE ERROR:", error);

    if (error?.issues) {
      throw new Error(JSON.stringify(error.issues, null, 2));
    }

    throw new Error(error.message || "Failed to generate interview report");
  }
}

module.exports = generateInterviewReport;