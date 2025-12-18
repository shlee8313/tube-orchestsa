
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { 
  Project, 
  Chapter, 
  Scene, 
  ChannelConfig, 
  YouTubeMeta, 
  BoardState, 
  ManimAction,
  SceneTracks
} from "../types";
import { BrowserStorage } from "../utils/BrowserStorage";

// Initialize AI Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Utility for exponential backoff retry logic.
 */
async function runWithRetry<T>(fn: () => Promise<T>, retries = 3): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    if (retries > 0 && (error.status === 429 || error.status >= 500)) {
      const wait = Math.pow(2, 4 - retries) * 1000;
      await new Promise(resolve => setTimeout(resolve, wait));
      return runWithRetry(fn, retries - 1);
    }
    throw error;
  }
}

/**
 * Agent 1: The Planner
 * Creates the high-level TOC for a long-form video.
 */
export async function generateProjectPlan(topic: string, config: ChannelConfig): Promise<Partial<Chapter>[]> {
  // Check for local duplicates first
  const isDuplicate = await BrowserStorage.checkDuplicate(topic);
  if (isDuplicate) {
    throw new Error(`Duplicate Topic Detected: "${topic}" has already been processed in local history.`);
  }

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Topic: ${topic}\nChannel Persona: ${config.personaPrompt}`,
    config: {
      systemInstruction: `You are a high-end YouTube Strategist for a '${config.type}' channel. 
      Create a detailed table of contents for a 15-30 minute video. 
      Divide the video into 5-8 logical chapters. 
      Provide a title and a narrative summary for each chapter.`,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            contextSummary: { type: Type.STRING, description: "Detailed narrative goal for this chapter" }
          },
          required: ["title", "contextSummary"]
        }
      }
    }
  });

  return JSON.parse(response.text || "[]");
}

/**
 * Agent 2: The Scripter
 * Generates the 3-track script and visual actions for a specific chapter.
 */
export async function generateChapterScript(
  chapter: Partial<Chapter>, 
  prevSummary: string, 
  config: ChannelConfig, 
  currentBoardState: BoardState
): Promise<Scene[]> {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Chapter Title: ${chapter.title}\nGoal: ${chapter.contextSummary}\nPrevious Chapter Context: ${prevSummary}`,
    config: {
      systemInstruction: `You are a world-class scriptwriter for ${config.name}.
      Current Board State: Objects currently visible: [${currentBoardState.objectsOnBoard.join(", ")}]. 
      Is board full: ${currentBoardState.isCleared ? 'No' : 'Potentially'}.
      
      Generate a sequence of scenes. For each scene, provide:
      1. ttsText: The spoken script.
      2. subtitle: On-screen captions.
      3. visualKeyword: Primary focus for animation.
      4. manimActions: A list of visual steps (write, erase_all, transform, etc).
      
      RULES:
      - If the previous scene or chapter left the board cluttered, start with an 'erase_all' action.
      - Maintain continuity. Refer to the previous context summary.
      - Each scene should be 15-30 seconds of speech.`,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            tracks: {
              type: Type.OBJECT,
              properties: {
                ttsText: { type: Type.STRING },
                subtitle: { type: Type.STRING },
                visualKeyword: { type: Type.STRING }
              },
              required: ["ttsText", "subtitle", "visualKeyword"]
            },
            actions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING, enum: ['write', 'erase_all', 'rewrite_context', 'transform', 'camera_move', 'create_shape', 'highlight'] },
                  description: { type: Type.STRING },
                  cameraAction: { type: Type.STRING, enum: ['zoom_in', 'zoom_out', 'pan_left', 'pan_right', 'static'] }
                },
                required: ["type", "description"]
              }
            }
          },
          required: ["tracks", "actions"]
        }
      }
    }
  });

  const parsedScenes = JSON.parse(response.text || "[]");
  return parsedScenes.map((s: any, idx: number) => ({
    ...s,
    id: crypto.randomUUID(),
    index: idx,
    manimCode: "", 
    boardState: { ...currentBoardState }, 
    assets: {}
  }));
}

/**
 * New Agent: User Script Adaptor
 * Transforms raw user input into structured scenes without creative deviation.
 */
export async function adaptUserScript(rawText: string, config: ChannelConfig, currentBoardState: BoardState): Promise<Scene[]> {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `RAW SCRIPT:\n${rawText}`,
    config: {
      systemInstruction: `You are an EXPERT VIDEO EDITOR.
      Adapt the user's RAW SCRIPT into structured JSON for our video engine.
      
      RULES:
      1. DO NOT change the meaning or add new content. Use the raw text for 'ttsText'.
      2. Split the text into logical scenes (approx 1-2 sentences per scene).
      3. Generate 'visualKeyword' and 'actions' to visualize the text using Manim.
      4. Style: ${config.manimStylePreset}`,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            tracks: {
              type: Type.OBJECT,
              properties: {
                ttsText: { type: Type.STRING },
                subtitle: { type: Type.STRING },
                visualKeyword: { type: Type.STRING }
              },
              required: ["ttsText", "subtitle", "visualKeyword"]
            },
            actions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING },
                  description: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    }
  });

  const parsed = JSON.parse(response.text || "[]");
  return parsed.map((s: any, idx: number) => ({
    ...s,
    id: crypto.randomUUID(),
    index: idx,
    manimCode: "",
    boardState: { ...currentBoardState },
    assets: {}
  }));
}

/**
 * Agent 3: The Manim Coder
 * Translates visual actions into raw Python code.
 */
export async function generateManimCode(scene: Scene, stylePreset: string): Promise<string> {
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview', 
    contents: `Scene Keywords: ${scene.tracks.visualKeyword}\nActions: ${JSON.stringify(scene.actions)}`,
    config: {
      systemInstruction: `You are a Manim Animation Expert. 
      Write a Python function 'construct(self)' for a Manim Scene class.
      
      STRICT RULES:
      - Output RAW Python code. NO markdown blocks, NO explanations.
      - Background MUST be transparent: 'self.camera.background_color = None'.
      - Use the style preset: ${stylePreset}.
      - Focus on kinetic typography for the keyword: "${scene.tracks.visualKeyword}".
      - Implement the requested actions: ${scene.actions.map(a => a.type).join(", ")}.`,
      thinkingConfig: { thinkingBudget: 2000 }
    }
  });

  return response.text?.replace(/```python|```/g, "").trim() || "";
}

/**
 * Agent 4: Metadata Generator
 * Creates viral YouTube assets for the finished project.
 */
export async function generateYouTubeMeta(projectSummary: string): Promise<YouTubeMeta> {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Video Summary: ${projectSummary}`,
    config: {
      systemInstruction: `You are a YouTube SEO and Virality Expert. 
      Generate metadata designed to maximize CTR and Watch Time.`,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          tags: { type: Type.ARRAY, items: { type: Type.STRING } },
          thumbnailPrompt: { type: Type.STRING, description: "Detailed prompt for DALL-E 3 to create a high-CTR thumbnail" }
        },
        required: ["title", "description", "tags", "thumbnailPrompt"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
}
