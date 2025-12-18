
import { Project, ChannelConfig } from "../types";

export type TaskType = 'manim_code' | 'tts_text' | 'image_gen';

export interface RenderTask {
  task_type: TaskType;
  scene_index: number;
  payload: string; // Python code OR Text for TTS OR Image Prompt
  filename_hint: string; // e.g., "ch1_sc01_visual.mp4"
}

export interface RenderManifest {
  project_id: string;
  timestamp: number;
  channel_info: {
    type: string; // 'economy' | 'mystery' | 'math' | 'custom'
    voice_id: string;
  };
  youtube_meta: {
    title: string;
    description: string;
    tags: string[];
  };
  // Flattened list of tasks for n8n to execute sequentially
  render_tasks: RenderTask[];
}

/**
 * Transforms the hierarchical Project object into a flat list of render tasks (RenderManifest).
 * Adheres to Phase 5 requirements for n8n/Automation compatibility.
 */
export const generateManifest = (project: Project, config: ChannelConfig): RenderManifest => {
  const render_tasks: RenderTask[] = [];
  let globalSceneIndex = 0;

  project.chapters.forEach((chapter, chIdx) => {
    chapter.scenes.forEach((scene, scIdx) => {
      const chNum = chIdx + 1;
      const scNum = scIdx + 1;
      // Filename hint format: ch1_sc01
      const baseHint = `ch${chNum}_sc${scNum.toString().padStart(2, '0')}`;

      // 1. Manim Code Task
      if (scene.manimCode) {
        render_tasks.push({
          task_type: 'manim_code',
          scene_index: globalSceneIndex,
          payload: scene.manimCode,
          filename_hint: `${baseHint}_visual.mp4`
        });
      }

      // 2. TTS Text Task
      if (scene.tracks.ttsText) {
        render_tasks.push({
          task_type: 'tts_text',
          scene_index: globalSceneIndex,
          payload: scene.tracks.ttsText,
          filename_hint: `${baseHint}_audio.mp3`
        });
      }

      // 3. Image Generation Task (If custom background is requested)
      if (scene.background?.mode === 'custom' && scene.background.prompt) {
        render_tasks.push({
          task_type: 'image_gen',
          scene_index: globalSceneIndex,
          payload: scene.background.prompt,
          filename_hint: `${baseHint}_bg.png`
        });
      }

      globalSceneIndex++;
    });
  });

  return {
    project_id: project.id,
    timestamp: Date.now(),
    channel_info: {
      type: config.type,
      voice_id: config.voiceId,
    },
    youtube_meta: {
      title: project.meta.title || project.name,
      description: project.meta.description || "",
      tags: project.meta.tags || []
    },
    render_tasks
  };
};

/**
 * Downloads the project manifest as a structured JSON file for the browser.
 * This JSON file acts as the primary trigger for the n8n video rendering workflow.
 */
export const downloadProjectPackage = (project: Project, config: ChannelConfig) => {
  const manifest = generateManifest(project, config);
  const json = JSON.stringify(manifest, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  
  // Naming format: project_[id]_[genre].json
  const safeId = project.id.slice(0, 8);
  const genre = config.type.toLowerCase();
  a.download = `project_${safeId}_${genre}.json`;
  
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

// Maintain compatibility with existing handleExport calls
export const downloadManifest = downloadProjectPackage;
