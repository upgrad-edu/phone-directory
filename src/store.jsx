import { createContext, useContext, useEffect, useState } from 'react';
import { loadState, normalizeUser, saveState, seedState, uid } from './data';

const DirectoryContext = createContext(null);

export function DirectoryProvider({ children }) {
  const [state, setState] = useState(loadState);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    saveState(state);
  }, [state]);

  function notify(message, tone = 'success') {
    const id = uid();
    setToasts((list) => [...list, { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((list) => list.filter((item) => item.id !== id));
    }, 3400);
  }

  function dismissToast(id) {
    setToasts((list) => list.filter((item) => item.id !== id));
  }

  function addUser(form) {
    const user = {
      id: uid(),
      ...normalizeUser(form),
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setState((current) => ({ ...current, users: [user, ...current.users] }));
    notify('Пользователь сохранён');
    return user;
  }

  function updateUser(id, form) {
    setState((current) => ({
      ...current,
      users: current.users.map((user) => (
        user.id === id ? { ...user, ...normalizeUser(form), updatedAt: Date.now() } : user
      )),
    }));
    notify('Данные пользователя обновлены');
  }

  function deleteUser(id) {
    setState((current) => ({ ...current, users: current.users.filter((user) => user.id !== id) }));
    notify('Запись удалена');
  }

  function addUnit(name) {
    const trimmed = name.trim();
    if (!trimmed) return { error: 'Укажите название' };
    if (state.units.some((unit) => unit.name.toLowerCase() === trimmed.toLowerCase())) {
      return { error: 'Такая воинская часть уже есть' };
    }
    setState((current) => ({ ...current, units: [...current.units, { id: uid(), name: trimmed }] }));
    notify('Воинская часть добавлена');
    return { ok: true };
  }

  function updateUnit(id, name) {
    const trimmed = name.trim();
    if (!trimmed) return { error: 'Укажите название' };
    if (state.units.some((unit) => unit.id !== id && unit.name.toLowerCase() === trimmed.toLowerCase())) {
      return { error: 'Такая воинская часть уже есть' };
    }
    setState((current) => ({
      ...current,
      units: current.units.map((unit) => (unit.id === id ? { ...unit, name: trimmed } : unit)),
    }));
    notify('Название обновлено');
    return { ok: true };
  }

  function deleteUnit(id) {
    const linked = state.subdivisions.some((item) => item.unitId === id) || state.users.some((user) => user.unitId === id);
    if (linked) {
      notify('Сначала перенесите подразделения и пользователей', 'danger');
      return false;
    }
    setState((current) => ({ ...current, units: current.units.filter((unit) => unit.id !== id) }));
    notify('Воинская часть удалена');
    return true;
  }

  function addSubdivision(name, unitId) {
    const trimmed = name.trim();
    if (!trimmed) return { error: 'Укажите название' };
    if (!unitId) return { error: 'Выберите воинскую часть' };
    if (state.subdivisions.some((item) => item.unitId === unitId && item.name.toLowerCase() === trimmed.toLowerCase())) {
      return { error: 'Такое подразделение уже есть в этой части' };
    }
    setState((current) => ({
      ...current,
      subdivisions: [...current.subdivisions, { id: uid(), name: trimmed, unitId }],
    }));
    notify('Подразделение добавлено');
    return { ok: true };
  }

  function updateSubdivision(id, name, unitId) {
    const trimmed = name.trim();
    if (!trimmed) return { error: 'Укажите название' };
    if (!unitId) return { error: 'Выберите воинскую часть' };
    const duplicate = state.subdivisions.some((item) => (
      item.id !== id && item.unitId === unitId && item.name.toLowerCase() === trimmed.toLowerCase()
    ));
    if (duplicate) return { error: 'Такое подразделение уже есть в этой части' };
    setState((current) => ({
      ...current,
      subdivisions: current.subdivisions.map((item) => (
        item.id === id ? { ...item, name: trimmed, unitId } : item
      )),
      users: current.users.map((user) => (
        user.subdivisionId === id ? { ...user, unitId, updatedAt: Date.now() } : user
      )),
    }));
    notify('Подразделение обновлено');
    return { ok: true };
  }

  function deleteSubdivision(id) {
    if (state.users.some((user) => user.subdivisionId === id)) {
      notify('Сначала переназначьте пользователей', 'danger');
      return false;
    }
    setState((current) => ({
      ...current,
      subdivisions: current.subdivisions.filter((item) => item.id !== id),
    }));
    notify('Подразделение удалено');
    return true;
  }

  function assignUser(userId, subdivisionId) {
    const subdivision = state.subdivisions.find((item) => item.id === subdivisionId);
    if (!subdivision) return;
    setState((current) => ({
      ...current,
      users: current.users.map((user) => (
        user.id === userId
          ? { ...user, subdivisionId, unitId: subdivision.unitId, updatedAt: Date.now() }
          : user
      )),
    }));
    notify('Пользователь привязан к подразделению');
  }

  function updateSettings(patch) {
    setState((current) => ({ ...current, settings: { ...current.settings, ...patch } }));
    notify('Настройки сохранены');
  }

  function replaceState(next) {
    setState(next);
    notify('Данные справочника обновлены');
  }

  function resetData() {
    setState(seedState());
    notify('Демонстрационные данные восстановлены');
  }

  const value = {
    ...state,
    toasts,
    dismissToast,
    notify,
    addUser,
    updateUser,
    deleteUser,
    addUnit,
    updateUnit,
    deleteUnit,
    addSubdivision,
    updateSubdivision,
    deleteSubdivision,
    assignUser,
    updateSettings,
    replaceState,
    resetData,
  };

  return <DirectoryContext.Provider value={value}>{children}</DirectoryContext.Provider>;
}

export function useDirectory() {
  const value = useContext(DirectoryContext);
  if (!value) throw new Error('DirectoryProvider is missing');
  return value;
}
