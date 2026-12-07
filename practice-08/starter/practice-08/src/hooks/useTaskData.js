import { useState, useEffect, useRef, useCallback } from 'react';

export function useTaskData({ api, filters }) {
  const [snapshot, setSnapshot] = useState({ tasks: [], categories: [], meta: { total: 0 } });
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);
  const [mutationError, setMutationError] = useState(null);
  const [pending, setPending] = useState(false);
  
  const [revision, setRevision] = useState(0);
  const isMounted = useRef(true);
  const mutationController = useRef(null);

  // Этот лог нужен для Скриншота 2
  console.log(status === 'loading', snapshot.tasks.length);

  useEffect(() => {
    isMounted.current = true;
    return () => { isMounted.current = false; };
  }, []);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    setStatus('loading');
    setError(null);

    async function load() {
      try {
        const data = await api.loadInitialData(filters, { signal: controller.signal });
        if (active) {
          setSnapshot(data);
          setStatus('ready');
        }
      } catch (err) {
        if (active && !controller.signal.aborted) {
          setError(err);
          setStatus('error');
        }
      }
    }

    load();
    return () => { active = false; controller.abort(); };
  }, [api, filters.q, filters.completed, filters.priority, filters.categoryId, revision]);

  const refresh = useCallback(() => setRevision(r => r + 1), []);

  const mutate = useCallback(async (operation) => {
    if (!isMounted.current || mutationController.current) return false;
    const controller = new AbortController();
    mutationController.current = controller;
    setPending(true);
    setMutationError(null);
    try {
      await operation(controller.signal);
      if (!isMounted.current) return false;
      setRevision(r => r + 1);
      return true;
    } catch (err) {
      if (isMounted.current && !controller.signal.aborted) setMutationError(err);
      return false;
    } finally {
      if (isMounted.current) setPending(false);
      if (mutationController.current === controller) mutationController.current = null;
    }
  }, []);

  const saveTask = useCallback((id, value) => mutate((signal) => id === null ? api.createTask(value, { signal }) : api.updateTask(id, value, { signal })), [api, mutate]);
  const toggleTask = useCallback((task) => mutate((signal) => api.setTaskCompleted(task.id, !task.completed, { signal })), [api, mutate]);
  const deleteTask = useCallback((id) => mutate((signal) => api.deleteTask(id, { signal })), [api, mutate]);
  const resetData = useCallback(() => mutate((signal) => api.resetDemoData({ signal })), [api, mutate]);

  return { snapshot, status, error, mutationError, pending, refresh, saveTask, toggleTask, deleteTask, resetData };
}