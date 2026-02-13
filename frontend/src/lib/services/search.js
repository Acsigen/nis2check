export function searchTasks(query, tasks) {
  if (!query || query.trim().length === 0) return [];

  const tokens = query.toLowerCase().trim().split(/\s+/);

  const results = tasks
    .map(task => {
      const titleLower = task.title.toLowerCase();
      const descLower = task.description.toLowerCase();
      const notesLower = (task.notes || '').toLowerCase();

      const allMatch = tokens.every(token =>
        titleLower.includes(token) ||
        descLower.includes(token) ||
        notesLower.includes(token)
      );

      if (!allMatch) return null;

      let score = 0;
      tokens.forEach(token => {
        if (titleLower.includes(token)) score += 10;
        if (descLower.includes(token)) score += 5;
        if (notesLower.includes(token)) score += 2;
      });

      return { task, score };
    })
    .filter(Boolean)
    .sort((a, b) =>
      b.score - a.score ||
      new Date(b.task.updated_at) - new Date(a.task.updated_at)
    )
    .slice(0, 10)
    .map(r => r.task);

  return results;
}
