export function pickNextSubtask(task) {
  const subs = Array.isArray(task?.subtasks) ? task.subtasks : [];
  return subs.find((s) => !s.completed) || null;
}
