
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ProficiencyLevel, AssessmentQuestion, StudyModule, GrammarExercise, ReadingExercise } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const modelName = "gemini-2.5-flash";

// --- Assessment ---

export const generateAssessmentQuestions = async (): Promise<AssessmentQuestion[]> => {
  const prompt = `Generate 5 multiple-choice Spanish questions to assess proficiency from A1 to C1. 
  The questions should get progressively harder. 
  Include grammar and vocabulary relevant to DELE exams.`;

  const schema: Schema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        id: { type: Type.INTEGER },
        question: { type: Type.STRING },
        options: { type: Type.ARRAY, items: { type: Type.STRING } },
        correctIndex: { type: Type.INTEGER },
        difficulty: { type: Type.STRING, enum: Object.values(ProficiencyLevel) }
      },
      required: ["id", "question", "options", "correctIndex", "difficulty"]
    }
  };

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        systemInstruction: "你是一位专业的DELE考试考官。请生成标准的西语测试题目。",
      },
    });

    const text = response.text;
    if (!text) return [];
    return JSON.parse(text) as AssessmentQuestion[];
  } catch (error) {
    console.error("Error generating assessment:", error);
    return [];
  }
};

// --- Curriculum ---

export const generateStudyPlan = async (level: ProficiencyLevel): Promise<StudyModule[]> => {
  const prompt = `为 ${level} 水平的学生创建 5 个学习模块。
  混合 DELE 考试准备内容（与等级相关）和日常生活场景。
  Translate the title and description to Simplified Chinese.
  Ensure some modules are focused on GRAMMAR and some on READING.
  For each module, provide a 'videoTopic' which is a search query for a YouTube video related to the lesson (e.g. 'Spanish conditional tense tutorial').`;

  const schema: Schema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        id: { type: Type.STRING },
        title: { type: Type.STRING },
        description: { type: Type.STRING },
        focus: { type: Type.STRING, enum: ['DELE', 'Daily Life'] },
        type: { type: Type.STRING, enum: ['READING', 'GRAMMAR', 'VOCABULARY'] },
        difficulty: { type: Type.STRING, enum: Object.values(ProficiencyLevel) },
        completed: { type: Type.BOOLEAN },
        videoTopic: { type: Type.STRING, description: "A short search query for a relevant educational video" }
      },
      required: ["id", "title", "description", "focus", "difficulty", "completed", "type", "videoTopic"]
    }
  };

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        systemInstruction: "你是一位西班牙语课程设计师。请生成中文的学习计划内容。",
      },
    });

    const text = response.text;
    if (!text) return [];
    return JSON.parse(text) as StudyModule[];
  } catch (error) {
    console.error("Error generating study plan:", error);
    return [];
  }
};

// --- Chat / Conversation ---

export const getConversationResponse = async (
  history: { role: string; parts: { text: string }[] }[],
  message: string,
  level: ProficiencyLevel
) => {
  try {
    const chat = ai.chats.create({
      model: modelName,
      config: {
        systemInstruction: `你是一位友好的西班牙语私教，正在辅导一位 ${level} 水平的学生。
        请用自然、适合该等级的西班牙语与学生对话。
        如果用户犯了明显的语法错误，请在回复的最后用中文温柔地指出并纠正 (格式: 💡 修正: ...)。
        保持回复简洁、鼓励性强。`,
      },
      history: history
    });

    const response = await chat.sendMessage({ message });
    return response.text || "";
  } catch (error) {
    console.error("Chat error:", error);
    return "Lo siento, hubo un error. 抱歉，出错了，请重试。";
  }
};

// --- Writing Correction ---

export const correctWriting = async (text: string, level: ProficiencyLevel) => {
  const prompt = `Correct the following Spanish text written by a ${level} student. 
  Provide the corrected version, constructive feedback explaining the errors (in Simplified Chinese), and a score out of 10 based on DELE criteria for that level.
  Text: "${text}"`;

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      original: { type: Type.STRING },
      corrected: { type: Type.STRING },
      feedback: { type: Type.STRING },
      score: { type: Type.NUMBER },
    },
    required: ["original", "corrected", "feedback", "score"]
  };

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      }
    });

    return response.text ? JSON.parse(response.text) : null;
  } catch (error) {
    console.error("Correction error:", error);
    return null;
  }
};

// --- Reading Generator ---

export const generateReadingExercise = async (level: ProficiencyLevel): Promise<ReadingExercise | null> => {
    const prompt = `Generate a reading comprehension lesson for DELE level ${level}.
    Topic: Culture, History, or Current Events in Hispanic world.
    
    Structure the response carefully:
    1. 'sentences': Break the text down into individual sentences. For EACH sentence, provide:
       - 'original': The Spanish text.
       - 'translation': Chinese translation.
       - 'grammarNote': A very brief explanation of a key grammar point in this sentence (e.g., "Use of Subjunctive here indicates doubt").
       - 'keywords': A list of 1-3 difficult words in this sentence with Chinese definitions.
    2. 'videoTopic': Search query for a related video.
    3. 'questions': 3 comprehension questions (questions in Spanish, answer explanations in Chinese).
    4. 'complexAnalysis': Pick the 2 most difficult/long sentences from the text and provide a detailed structural breakdown (Subject, Predicate, Clauses) in Chinese.
    `;
  
    const schema: Schema = {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        videoTopic: { type: Type.STRING },
        sentences: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              original: { type: Type.STRING },
              translation: { type: Type.STRING },
              grammarNote: { type: Type.STRING },
              keywords: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    word: { type: Type.STRING },
                    definition: { type: Type.STRING }
                  }
                }
              }
            }
          }
        },
        questions: {
          type: Type.ARRAY,
          items: {
             type: Type.OBJECT,
             properties: {
                 question: { type: Type.STRING },
                 answer: { type: Type.STRING }
             }
          }
        },
        complexAnalysis: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              sentence: { type: Type.STRING },
              translation: { type: Type.STRING },
              breakdown: { type: Type.STRING, description: "Detailed grammatical breakdown of the sentence structure" }
            }
          }
        }
      },
      required: ["title", "sentences", "videoTopic", "questions", "complexAnalysis"]
    };
  
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: schema,
        }
      });
  
      return response.text ? JSON.parse(response.text) : null;
    } catch (error) {
      console.error("Reading gen error:", error);
      return null;
    }
  };

// --- Grammar Generator ---

export const generateGrammarExercise = async (level: ProficiencyLevel): Promise<GrammarExercise | null> => {
  const prompt = `Generate a grammar lesson for a Spanish learner at level ${level}.
  1. Choose a specific grammar topic relevant to this level (e.g., Subjunctive, Past Tense, Prepositions).
  2. Provide a clear explanation in Simplified Chinese.
  3. Provide a search query for a YouTube video tutorial on this specific topic.
  4. Provide 3 practice multiple-choice questions.`;

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING },
      explanation: { type: Type.STRING },
      videoSearchQuery: { type: Type.STRING },
      practice: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            options: { type: Type.ARRAY, items: { type: Type.STRING } },
            correctIndex: { type: Type.INTEGER },
            explanation: { type: Type.STRING }
          }
        }
      }
    },
    required: ["title", "explanation", "videoSearchQuery", "practice"]
  };

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      }
    });

    return response.text ? JSON.parse(response.text) : null;
  } catch (error) {
    console.error("Grammar gen error:", error);
    return null;
  }
};
