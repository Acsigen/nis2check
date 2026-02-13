import { APP_VERSION } from '../repository/keys.js';
import { formatDateForFilename } from '../utils/date.js';

export function exportData(sections, subsections, tasks, metadata) {
  const exportObj = {
    version: APP_VERSION,
    exported_at: new Date().toISOString(),
    data: {
      sections,
      subsections,
      tasks,
      metadata
    }
  };

  const blob = new Blob(
    [JSON.stringify(exportObj, null, 2)],
    { type: 'application/json' }
  );

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `nis2check_export_${formatDateForFilename(new Date())}.json`;
  a.click();
  URL.revokeObjectURL(url);

  console.log('Export completed:', a.download);
}

// Maximum file size for JSON imports: 5MB (Finding #6)
const MAX_FILE_SIZE = 5 * 1024 * 1024;

export function readJsonFile(file) {
  return new Promise((resolve, reject) => {
    // Validate file size before reading (Finding #6)
    if (file.size > MAX_FILE_SIZE) {
      reject(new Error('FILE_TOO_LARGE'));
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        resolve(data);
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    };
    reader.onerror = () => reject(new Error('FILE_READ_ERROR'));
    reader.readAsText(file);
  });
}
