
import { 
  Project, 
  Chapter, 
  Scene, 
  ChannelConfig, 
  BoardState, 
  RecoveryFile
} from "../types";
import { 
  generateProjectPlan, 
  generateChapterScript, 
  adaptUserScript,
  generateManimCode, 
  generateYouTubeMeta 
} from "./geminiService";
import { BrowserStorage } from "../utils/BrowserStorage";
import { GoogleSheetsManager } from "../utils/GoogleSheetsManager";

/**
 * [Requirement 1] Smart Retry Utility
 * Handles API Rate Limits (429) and Server Errors with exponential backoff.
 * Retries up to 3 times (Total 4 attempts).
 */
async function runWithRetry<T>(fn: () => Promise<T>, retries = 3): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    const isRetryable = 
      error.status === 429 || 
      error.status >= 500 || 
      error.message?.toLowerCase().includes('quota') ||
      error.message?.toLowerCase().includes('rate limit');

    if (retries > 0 && isRetryable) {
      // Exponential backoff: 1.5s, 3s, 6s...
      const wait = Math.pow(2, 4 - retries) * 1500;
      console.warn(`[Pipeline Engine] API Error: ${error.message}. Retrying in ${wait}ms... (${retries} retries left)`);
      await new Promise(resolve => setTimeout(resolve, wait));
      return runWithRetry(fn, retries - 1);
    }
    throw error;
  }
}

/**
 * The Pipeline Engine responsible for the Chapter Loop and state management.
 */
export class PipelineEngine {
  private project: Project | null = null;
  private onStatusUpdate: (msg: string) => void;

  constructor(onStatusUpdate: (msg: string) => void) {
    this.onStatusUpdate = onStatusUpdate;
  }

  /**
   * Initializes a new project.
   */
  async initializeProject(topic: string, config: ChannelConfig, userScript?: string): Promise<Project> {
    this.onStatusUpdate(`Initializing Pipeline: ${topic}`);
    
    // Check local duplicates
    const isDuplicate = await BrowserStorage.checkDuplicate(topic);
    if (isDuplicate) {
      throw new Error(`Duplicate detected: "${topic}" has already been processed.`);
    }

    // [Planning Phase]
    const chaptersData = await runWithRetry(() => generateProjectPlan(topic, config));
    
    const project: Project = {
      id: crypto.randomUUID(),
      name: topic,
      channelId: config.id,
      globalContextSummary: topic,
      userScript: userScript,
      meta: { title: "", description: "", tags: [], thumbnailPrompt: "" },
      chapters: chaptersData.map((c, i) => ({
        id: crypto.randomUUID(),
        index: i,
        title: c.title || `Chapter ${i + 1}`,
        contextSummary: c.contextSummary || "",
        scenes: [],
        status: { isScriptDone: false, isCodeGenerated: false, isApproved: false }
      })),
      progress: {
        currentChapterIndex: 0,
        currentStep: 'planning',
        lastSavedTimestamp: new Date().toISOString()
      }
    };

    this.project = project;
    await BrowserStorage.saveProject(project);
    this.onStatusUpdate(`Project synchronized: ${project.chapters.length} chapters mapped.`);
    return project;
  }

  /**
   * Processes the next pending chapter in the loop.
   */
  async processNextChapter(config: ChannelConfig): Promise<Project> {
    if (!this.project) throw new Error("No active project loaded.");

    const idx = this.project.progress.currentChapterIndex;
    
    if (idx >= this.project.chapters.length) {
      return await this.finalizeProject();
    }

    const chapter = this.project.chapters[idx];
    this.onStatusUpdate(`Processing Chapter ${idx + 1}/${this.project.chapters.length}: ${chapter.title}`);

    // [Requirement 2] Context Injection & Board Continuity
    // We pass the global theme OR the summary of the previous chapter to the AI.
    const prevSummary = idx === 0 ? this.project.globalContextSummary : this.project.chapters[idx - 1].contextSummary;
    
    // Retrieve board state from the last scene of the previous chapter
    const lastBoardState: BoardState = idx === 0 
      ? { objectsOnBoard: [], lastPosition: { x: 0, y: 0, z: 0 }, isCleared: true }
      : this.project.chapters[idx - 1].scenes.slice(-1)[0]?.boardState || { objectsOnBoard: [], lastPosition: { x: 0, y: 0, z: 0 }, isCleared: true };

    // 1. Scripting Branch
    if (!chapter.status.isScriptDone) {
      this.project.progress.currentStep = 'scripting';
      this.onStatusUpdate("Generating Script & Visual Cues...");
      
      let scenes: Scene[];
      // If user provided a script, we use the adaptor for Chapter 1
      if (this.project.userScript && idx === 0) {
        scenes = await runWithRetry(() => adaptUserScript(this.project!.userScript!, config, lastBoardState));
      } else {
        scenes = await runWithRetry(() => generateChapterScript(chapter, prevSummary, config, lastBoardState));
      }
      
      chapter.scenes = scenes;
      chapter.status.isScriptDone = true;
      await BrowserStorage.saveProject(this.project);
      this.onStatusUpdate(`Scripting complete for Chapter ${idx + 1}.`);
    }

    // 2. Manim Coding Branch
    if (!chapter.status.isCodeGenerated) {
      this.project.progress.currentStep = 'coding';
      
      for (let i = 0; i < chapter.scenes.length; i++) {
        const scene = chapter.scenes[i];
        this.onStatusUpdate(`Generating Manim Code [Scene ${i + 1}/${chapter.scenes.length}]...`);
        
        scene.manimCode = await runWithRetry(() => generateManimCode(scene, config.manimStylePreset));
        
        // Frequent save to IndexedDB to prevent data loss on long runs
        await BrowserStorage.saveProject(this.project);
      }
      
      chapter.status.isCodeGenerated = true;
      this.onStatusUpdate(`Visual Encoding complete for Chapter ${idx + 1}.`);
    }

    // Advance Chapter Loop
    this.project.progress.currentChapterIndex++;
    this.project.progress.lastSavedTimestamp = new Date().toISOString();
    await BrowserStorage.saveProject(this.project);

    // If that was the last chapter, finalize automatically
    if (this.project.progress.currentChapterIndex === this.project.chapters.length) {
      return await this.finalizeProject();
    }

    return this.project;
  }

  /**
   * [Requirement 3] Finalize Project & Google Sheets Logging
   */
  private async finalizeProject(): Promise<Project> {
    if (!this.project) throw new Error("No project to finalize.");
    
    this.onStatusUpdate("Finalizing Assets & YouTube Metadata...");
    this.project.progress.currentStep = 'review';
    
    // Collect all chapter summaries for metadata context
    const fullSummary = this.project.chapters.map(c => c.contextSummary).join("\n");
    this.project.meta = await runWithRetry(() => generateYouTubeMeta(fullSummary));
    
    this.project.progress.currentStep = 'completed';
    await BrowserStorage.saveProject(this.project);
    await BrowserStorage.saveToHistory(this.project.name);

    // Logging to Google Sheets
    try {
      this.onStatusUpdate("Pushing logs to Cloud Archive (Google Sheets)...");
      await GoogleSheetsManager.logCompletedProject(
        this.project.name,
        this.project.channelId,
        this.project.meta.title,
        { link: "READY_FOR_EXPORT", date: new Date().toLocaleDateString() },
        `renders/${this.project.name.replace(/\s+/g, '_')}_final.mp4`
      );
      this.onStatusUpdate("Cloud Log Updated successfully.");
    } catch (sheetError: any) {
      console.error("[Pipeline Engine] Sheets Logging Failed:", sheetError);
      this.onStatusUpdate(`Warning: Cloud logging failed (${sheetError.message}). Local project is still safe.`);
    }

    this.onStatusUpdate("CRITICAL_PATH_COMPLETE: Project is ready for export.");
    return this.project;
  }

  async loadProject(id: string): Promise<Project> {
    const loaded = await BrowserStorage.getProject(id);
    if (!loaded) throw new Error("Project not found.");
    this.project = loaded;
    return loaded;
  }

  exportRecovery(): RecoveryFile {
    if (!this.project) throw new Error("No active project");
    return {
      version: "2.1.0",
      project: this.project,
      exportTimestamp: new Date().toISOString()
    };
  }
}
