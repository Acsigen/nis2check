import { describe, it, expect } from 'vitest';
import { enrichTemplate } from '../../src/lib/services/template.js';
import { isValidUUID } from '../../src/lib/utils/uuid.js';

const MOCK_TEMPLATE = [
  {
    section_title: 'Cerințe Organizaționale',
    subsections: [
      {
        subsection_title: 'Managementul Riscului',
        tasks: [
          {
            title: 'Documentație Organizațională',
            description: 'Verificarea existenței documentației'
          },
          {
            title: 'Registrul de Riscuri',
            description: 'Inspectarea registrului de riscuri'
          }
        ]
      }
    ]
  },
  {
    section_title: 'Măsuri Tehnice',
    subsections: [
      {
        subsection_title: 'Controlul Accesului',
        tasks: [
          {
            title: 'MFA pentru Administratori',
            description: 'Verificarea configurațiilor MFA'
          }
        ]
      }
    ]
  }
];

describe('enrichTemplate', () => {
  it('generates correct number of sections', () => {
    const { sections } = enrichTemplate(MOCK_TEMPLATE);
    expect(sections).toHaveLength(2);
  });

  it('generates correct number of subsections', () => {
    const { subsections } = enrichTemplate(MOCK_TEMPLATE);
    expect(subsections).toHaveLength(2);
  });

  it('generates correct number of tasks', () => {
    const { tasks } = enrichTemplate(MOCK_TEMPLATE);
    expect(tasks).toHaveLength(3);
  });

  it('assigns valid UUIDs to all entities', () => {
    const { sections, subsections, tasks } = enrichTemplate(MOCK_TEMPLATE);
    sections.forEach(s => expect(isValidUUID(s.id)).toBe(true));
    subsections.forEach(s => expect(isValidUUID(s.id)).toBe(true));
    tasks.forEach(t => expect(isValidUUID(t.id)).toBe(true));
  });

  it('sets all tasks to "to_do" status', () => {
    const { tasks } = enrichTemplate(MOCK_TEMPLATE);
    tasks.forEach(t => expect(t.status).toBe('to_do'));
  });

  it('sets empty notes on all tasks', () => {
    const { tasks } = enrichTemplate(MOCK_TEMPLATE);
    tasks.forEach(t => expect(t.notes).toBe(''));
  });

  it('sets created_at and updated_at timestamps', () => {
    const { tasks } = enrichTemplate(MOCK_TEMPLATE);
    tasks.forEach(t => {
      expect(t.created_at).toBeTruthy();
      expect(t.updated_at).toBeTruthy();
      expect(t.created_at).toBe(t.updated_at);
    });
  });

  it('links subsections to their parent section', () => {
    const { sections, subsections } = enrichTemplate(MOCK_TEMPLATE);
    const sectionIds = new Set(sections.map(s => s.id));
    subsections.forEach(sub => {
      expect(sectionIds.has(sub.section_id)).toBe(true);
    });
  });

  it('links tasks to their parent section and subsection', () => {
    const { sections, subsections, tasks } = enrichTemplate(MOCK_TEMPLATE);
    const sectionIds = new Set(sections.map(s => s.id));
    const subsectionIds = new Set(subsections.map(s => s.id));
    tasks.forEach(t => {
      expect(sectionIds.has(t.section_id)).toBe(true);
      expect(subsectionIds.has(t.subsection_id)).toBe(true);
    });
  });

  it('assigns correct order values', () => {
    const { sections, subsections, tasks } = enrichTemplate(MOCK_TEMPLATE);
    expect(sections[0].order).toBe(1);
    expect(sections[1].order).toBe(2);
    expect(subsections[0].order).toBe(1);
    expect(tasks[0].order).toBe(1);
    expect(tasks[1].order).toBe(2);
  });

  it('preserves original titles and descriptions', () => {
    const { sections, tasks } = enrichTemplate(MOCK_TEMPLATE);
    expect(sections[0].section_title).toBe('Cerințe Organizaționale');
    expect(tasks[0].title).toBe('Documentație Organizațională');
    expect(tasks[0].description).toBe('Verificarea existenței documentației');
  });
});
