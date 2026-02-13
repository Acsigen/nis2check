export const LABELS = {
  appTitle: 'NIS2CHECK',
  dashboard: 'Tablou de Bord',
  listView: 'Vizualizare Lista',
  kanban: 'Kanban',
  search: 'Caută',
  searchPlaceholder: 'Caută task-uri...',
  filter: 'Filtrează',
  export: 'Exportă',
  import: 'Importă',
  reset: 'Resetează',
  cancel: 'Anulează',
  save: 'Salvează',
  start: 'Începe',
  settings: 'Setări',
  tasks: 'Task-uri',
  section: 'Secțiune',
  subsection: 'Subsecțiune',
  status: 'Status',
  created: 'Creat',
  updated: 'Actualizat',
  description: 'Descriere',
  notes: 'Note',
  allSections: 'Toate Secțiunile',
  allSubsections: 'Toate Subsecțiunile',
  allStatuses: 'Toate Statusurile',
  resetFilters: 'Resetează Filtre',
  exportData: 'Exportă Date',
  importData: 'Importă Date',
  resetApp: 'Resetează Aplicația',
  noTasksFound: 'Niciun task găsit.',
  noFilterResults: 'Niciun task găsit cu filtrele selectate.',
  showing: 'Afișare',
  of: 'din',
  progress: 'Progres',
  total: 'Total',
  completed: 'Finalizate',
  remaining: 'Rămase',
  recentActivity: 'Activitate Recentă',
  progressBySection: 'Progres pe Secțiuni',
  statusDistribution: 'Distribuție Status'
};

export const MESSAGES = {
  welcomeTitle: 'NIS2CHECK',
  welcomeDescription: 'NIS2CHECK este o platformă de audit concepută pentru a ajuta organizațiile din România să gestioneze și să monitorizeze conformitatea cu Directiva NIS2 (Directiva privind securitatea rețelelor și a sistemelor informatice). Aplicația oferă o abordare structurată pentru gestionarea sarcinilor de audit, vizualizarea progresului și menținerea documentației de conformitate. Începeți prin a inițializa auditul pentru a obține o vedere de ansamblu asupra cerințelor NIS2 aplicabile organizației dumneavoastră.',
  importConfirmTitle: 'Importare Date',
  importConfirmMessage: 'Această acțiune va suprascrie toate datele existente. Doriți să continuați?',
  resetConfirmTitle: 'Resetare Aplicație',
  resetConfirmMessage: 'Această acțiune va șterge toate datele și va reseta aplicația. Doriți să continuați?',
  importSuccess: 'Datele au fost importate cu succes.',
  exportSuccess: 'Datele au fost exportate cu succes.',
  resetSuccess: 'Aplicația a fost resetată.',
  templateLoadError: 'Eroare la încărcarea șablonului. Încercați din nou.',
  storageFull: 'Spațiul de stocare este plin. Exportați datele și resetați aplicația.',
  storageCorrupt: 'Datele stocate sunt corupte. Importați un backup sau resetați aplicația.',
  invalidJsonFile: 'Fișierul nu este un JSON valid.',
  incompatibleSchema: 'Structura fișierului nu este compatibilă.',
  incompatibleVersion: 'Versiunea fișierului importat nu este compatibilă cu versiunea aplicației.',
  missingFields: 'Fișierul importat este incomplet. Lipsesc câmpuri obligatorii.',
  invalidReferences: 'Fișierul conține referințe invalide între entități.',
  notesMaxLength: 'Notele nu pot depăși 2000 de caractere.'
};

export const ROUTES = {
  landing: '/',
  dashboard: '/dashboard',
  list: '/list',
  kanban: '/kanban'
};

export const STATUS_LABELS = {
  to_do: 'De făcut',
  in_progress: 'În lucru',
  to_be_reviewed: 'De revizuit',
  done: 'Finalizat'
};
