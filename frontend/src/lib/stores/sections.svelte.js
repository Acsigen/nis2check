import * as repository from '../repository/storage.js';

// Core state
let sections = $state(repository.loadSections());
let subsections = $state(repository.loadSubsections());

// Derived: subsections grouped by section
let subsectionsBySection = $derived(() => {
  const map = {};
  for (const sub of subsections) {
    if (!map[sub.section_id]) {
      map[sub.section_id] = [];
    }
    map[sub.section_id].push(sub);
  }
  return map;
});

function persistSections() {
  repository.saveSections(sections);
}

function persistSubsections() {
  repository.saveSubsections(subsections);
}

// Actions
function setSections(newSections) {
  sections.length = 0;
  sections.push(...newSections);
  persistSections();
}

function setSubsections(newSubsections) {
  subsections.length = 0;
  subsections.push(...newSubsections);
  persistSubsections();
}

function getSection(sectionId) {
  return sections.find(s => s.id === sectionId) || null;
}

function getSubsection(subsectionId) {
  return subsections.find(s => s.id === subsectionId) || null;
}

function getSubsectionsForSection(sectionId) {
  return subsections.filter(s => s.section_id === sectionId);
}

export function getSectionStore() {
  return {
    get sections() { return sections; },
    get subsections() { return subsections; },
    get subsectionsBySection() { return subsectionsBySection; },
    setSections,
    setSubsections,
    getSection,
    getSubsection,
    getSubsectionsForSection
  };
}
