import { generateUUID } from '../utils/uuid.js';
import { nowISO } from '../utils/date.js';

const MAX_RETRIES = 3;
const BASE_DELAY_MS = 1000;
const BACKOFF_MULTIPLIER = 2; // Finding #14: Extract magic number for exponential backoff

// Finding #11: Add HTTP timeout (10 seconds)
const FETCH_TIMEOUT_MS = 10000;

export async function fetchTemplate() {
  let lastError;

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      // Create AbortController for timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

      const response = await fetch('/api/template', {
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      const template = await response.json();
      validateTemplate(template);
      return template;
    } catch (e) {
      lastError = e;
      const errorMsg = e.name === 'AbortError' ? 'Request timeout' : e.message;
      console.error(`Template fetch attempt ${attempt + 1} failed: ${errorMsg}`, e);
      if (attempt < MAX_RETRIES - 1) {
        const delay = BASE_DELAY_MS * Math.pow(BACKOFF_MULTIPLIER, attempt);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError;
}

function validateTemplate(template) {
  if (!Array.isArray(template) || template.length === 0) {
    throw new Error('Template must be a non-empty array of sections');
  }

  for (const section of template) {
    if (!section.section_title || !Array.isArray(section.subsections)) {
      throw new Error('Each section must have section_title and subsections array');
    }
    for (const sub of section.subsections) {
      if (!sub.subsection_title || !Array.isArray(sub.tasks)) {
        throw new Error('Each subsection must have subsection_title and tasks array');
      }
      for (const task of sub.tasks) {
        if (!task.title || !task.description) {
          throw new Error('Each task must have title and description');
        }
      }
    }
  }
}

export function enrichTemplate(template) {
  const sections = [];
  const subsections = [];
  const tasks = [];
  const now = nowISO();

  template.forEach((section, sIdx) => {
    const sectionId = generateUUID();
    sections.push({
      id: sectionId,
      section_title: section.section_title,
      order: sIdx + 1
    });

    section.subsections.forEach((sub, subIdx) => {
      const subsectionId = generateUUID();
      subsections.push({
        id: subsectionId,
        section_id: sectionId,
        subsection_title: sub.subsection_title,
        order: subIdx + 1
      });

      sub.tasks.forEach((task, tIdx) => {
        tasks.push({
          id: generateUUID(),
          title: task.title,
          description: task.description,
          status: 'to_do',
          section_id: sectionId,
          subsection_id: subsectionId,
          notes: '',
          created_at: now,
          updated_at: now,
          order: tIdx + 1,
          version: 0  // Finding #7: Initialize version for optimistic locking
        });
      });
    });
  });

  return { sections, subsections, tasks };
}
