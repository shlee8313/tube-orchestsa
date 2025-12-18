
import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { Project } from '../types';

interface ManimOrchestraDB extends DBSchema {
  history: {
    key: string; // Topic
    value: {
      topic: string;
      timestamp: number;
    };
  };
  projects: {
    key: string; // Project ID
    value: Project;
  };
}

const DB_NAME = 'ManimOrchestraDB';

export const BrowserStorage = {
  dbPromise: null as Promise<IDBPDatabase<ManimOrchestraDB>> | null,

  async getDB() {
    if (!this.dbPromise) {
      this.dbPromise = openDB<ManimOrchestraDB>(DB_NAME, 2, {
        upgrade(db, oldVersion) {
          if (oldVersion < 1) {
            db.createObjectStore('history', { keyPath: 'topic' });
          }
          if (oldVersion < 2) {
            db.createObjectStore('projects', { keyPath: 'id' });
          }
        },
      });
    }
    return this.dbPromise;
  },

  /**
   * Check for duplicate topics in local history.
   */
  async checkDuplicate(topic: string): Promise<boolean> {
    const db = await this.getDB();
    const existing = await db.get('history', topic);
    return !!existing;
  },

  /**
   * Save a completed topic to history.
   */
  async saveToHistory(topic: string): Promise<void> {
    const db = await this.getDB();
    await db.put('history', {
      topic: topic,
      timestamp: Date.now(),
    });
  },

  /**
   * Save a project object.
   */
  async saveProject(project: Project): Promise<void> {
    const db = await this.getDB();
    await db.put('projects', project);
  },

  /**
   * Retrieve a project by ID.
   */
  async getProject(id: string): Promise<Project | undefined> {
    const db = await this.getDB();
    return await db.get('projects', id);
  },

  /**
   * Delete a project.
   */
  async deleteProject(id: string): Promise<void> {
    const db = await this.getDB();
    await db.delete('projects', id);
  }
};
