import { isValidUUID } from '../utils/uuid.js';
import { isValidISO8601 } from '../utils/date.js';
import { VALID_STATUSES } from '../constants/statuses.js';
import { APP_VERSION } from '../repository/keys.js';
import { MESSAGES } from '../constants/i18n.js';

export function validateImportData(data) {
  const errors = [];

  if (!data || typeof data !== 'object') {
    return { valid: false, errors: [MESSAGES.invalidJsonFile] };
  }

  // Version check
  if (!data.version) {
    errors.push(MESSAGES.missingFields);
  } else {
    const [importMajor] = data.version.split('.');
    const [appMajor] = APP_VERSION.split('.');
    if (importMajor !== appMajor) {
      errors.push(MESSAGES.incompatibleVersion);
    }
  }

  // Data structure check
  if (!data.data) {
    errors.push(MESSAGES.incompatibleSchema);
    return { valid: false, errors };
  }

  const { sections, subsections, tasks } = data.data;

  if (!Array.isArray(sections) || !Array.isArray(subsections) || !Array.isArray(tasks)) {
    errors.push(MESSAGES.incompatibleSchema);
    return { valid: false, errors };
  }

  // Validate sections
  const sectionIds = new Set();
  for (const section of sections) {
    if (!section.id || !section.section_title) {
      errors.push(MESSAGES.missingFields);
      break;
    }
    if (!isValidUUID(section.id)) {
      errors.push(MESSAGES.invalidReferences);
      break;
    }
    sectionIds.add(section.id);
  }

  // Validate subsections
  const subsectionIds = new Set();
  for (const sub of subsections) {
    if (!sub.id || !sub.section_id || !sub.subsection_title) {
      errors.push(MESSAGES.missingFields);
      break;
    }
    if (!isValidUUID(sub.id) || !isValidUUID(sub.section_id)) {
      errors.push(MESSAGES.invalidReferences);
      break;
    }
    if (!sectionIds.has(sub.section_id)) {
      errors.push(MESSAGES.invalidReferences);
      break;
    }
    subsectionIds.add(sub.id);
  }

  // Validate tasks
  for (const task of tasks) {
    if (!task.id || !task.title || !task.description || !task.status ||
        !task.section_id || !task.subsection_id) {
      errors.push(MESSAGES.missingFields);
      break;
    }
    if (!isValidUUID(task.id) || !isValidUUID(task.section_id) || !isValidUUID(task.subsection_id)) {
      errors.push(MESSAGES.invalidReferences);
      break;
    }
    if (!VALID_STATUSES.has(task.status)) {
      errors.push(MESSAGES.incompatibleSchema);
      break;
    }
    if (!sectionIds.has(task.section_id)) {
      errors.push(MESSAGES.invalidReferences);
      break;
    }
    if (!subsectionIds.has(task.subsection_id)) {
      errors.push(MESSAGES.invalidReferences);
      break;
    }
    if (task.created_at && !isValidISO8601(task.created_at)) {
      errors.push(MESSAGES.incompatibleSchema);
      break;
    }
    if (task.notes && task.notes.length > 2000) {
      errors.push(MESSAGES.notesMaxLength);
      break;
    }
  }

  // Deduplicate errors
  const uniqueErrors = [...new Set(errors)];
  return { valid: uniqueErrors.length === 0, errors: uniqueErrors };
}
