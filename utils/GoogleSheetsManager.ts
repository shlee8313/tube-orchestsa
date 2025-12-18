
import { SheetIdea } from '../types';

/**
 * CSV 파서: 구글 시트 CSV 내보내기 데이터를 2차원 배열로 변환
 */
const parseCSV = (text: string): string[][] => {
  const lines = text.split(/\r?\n/);
  return lines
    .filter(line => line.trim().length > 0)
    .map(line => {
      const result = [];
      let current = '';
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') inQuotes = !inQuotes;
        else if (char === ',' && !inQuotes) {
          result.push(current.trim());
          current = '';
        } else {
          current += char;
        }
      }
      result.push(current.trim());
      return result;
    });
};

export const GoogleSheetsManager = {
  /**
   * 공개된 구글 시트에서 데이터를 가져옵니다.
   * Gemini API Key는 시트 권한이 없으므로, 무인증(No-Auth) 공개 URL을 사용합니다.
   */
  async fetchPendingIdeas(spreadsheetId: string): Promise<SheetIdea[]> {
    console.log(`[CloudSync] Syncing with Public Access Mode: ${spreadsheetId}`);
    
    try {
      // 1. 가장 호환성이 높은 CSV 내보내기 엔드포인트 사용
      // gid=0은 첫 번째 탭을 의미합니다. 만약 특정 탭이 'Ideas'라면 시트에서 탭 순서를 첫 번째로 옮겨주세요.
      const exportUrl = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/export?format=csv&gid=0`;
      
      const response = await fetch(exportUrl, {
        method: 'GET',
        mode: 'cors',
        credentials: 'omit' // 쿠키나 인증 헤더를 보내지 않음으로써 구글의 Auth 로그인을 우회 시도
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: 시트 주소가 올바르지 않거나 접근이 거부되었습니다.`);
      }

      const text = await response.text();

      // 시트가 비공개일 경우 구글은 CSV 대신 로그인 HTML 페이지를 보냅니다.
      if (text.includes('<!DOCTYPE html') || text.includes('goog-ms-login') || text.includes('ServiceLogin')) {
        throw new Error("시트가 '비공개' 상태입니다. [공유 -> 링크가 있는 모든 사용자에게 뷰어]로 설정을 변경해야만 동기화가 가능합니다.");
      }

      const rows = parseCSV(text);
      
      // 첫 번째 줄(헤더) 제거
      if (rows.length > 0) rows.shift();
      
      const ideas = this.parseRows(rows);
      
      if (ideas.length === 0 && rows.length > 0) {
        console.warn("Raw rows found, but none matched 'Pending' status. Check D column.");
      }
      
      return ideas;

    } catch (err: any) {
      console.error("[CloudSync] Critical Failure:", err);
      throw err;
    }
  },

  /**
   * 로우 데이터를 SheetIdea 객체 배열로 변환
   */
  parseRows(rows: any[][]): SheetIdea[] {
    const ideas: SheetIdea[] = [];
    if (rows && rows.length > 0) {
      rows.forEach((row, index) => {
        // A: Topic, B: Genre, C: Script, D: Status
        const topic = (row[0] || '').replace(/^"|"$/g, '').trim();
        const genre = (row[1] || '').replace(/^"|"$/g, '').trim().toLowerCase();
        const userScript = (row[2] || '').replace(/^"|"$/g, '').trim();
        const status = (row[3] || '').replace(/^"|"$/g, '').trim();

        // 주제가 있고 상태가 Done이 아닌 것만 가져옴
        if (topic && status.toLowerCase() !== 'done') {
          ideas.push({
            rowIndex: index + 2,
            topic: topic,
            genre: (genre || 'economy') as any,
            userScript: userScript || undefined
          });
        }
      });
    }
    return ideas;
  },

  /**
   * 로그 기록 (이 기능은 반드시 OAuth2 인증이 필요하므로 현재는 비활성화됨)
   */
  async logCompletedProject(
    projectName: string,
    channelId: string,
    metaTitle: string,
    exportInfo: { link: string; date: string },
    renderPath: string
  ): Promise<void> {
    console.warn("Cloud Logging: Write-access requires full GCP OAuth which is disabled to prevent Key conflicts.");
    return Promise.resolve();
  }
};
