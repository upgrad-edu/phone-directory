import { useState } from 'react';
import { findUnit, fullName } from '../data';
import { useDirectory } from '../store';
import { Icon, Modal } from '../ui';

export default function Subdivisions() {
  const {
    units,
    subdivisions,
    users,
    addSubdivision,
    updateSubdivision,
    deleteSubdivision,
    assignUser,
  } = useDirectory();
  const [name, setName] = useState('');
  const [unitId, setUnitId] = useState(units[0]?.id || '');
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState('');
  const [draftName, setDraftName] = useState('');
  const [draftUnit, setDraftUnit] = useState('');
  const [editError, setEditError] = useState('');
  const [selectedId, setSelectedId] = useState(subdivisions[0]?.id || '');
  const [assignId, setAssignId] = useState('');
  const [pending, setPending] = useState(null);

  const selected = subdivisions.find((item) => item.id === selectedId) || subdivisions[0];
  const members = users
    .filter((user) => user.subdivisionId === selected?.id)
    .sort((a, b) => fullName(a).localeCompare(fullName(b), 'ru'));
  const candidates = users
    .filter((user) => user.subdivisionId !== selected?.id)
    .sort((a, b) => fullName(a).localeCompare(fullName(b), 'ru'));

  function submit(event) {
    event.preventDefault();
    const result = addSubdivision(name, unitId);
    if (result.error) {
      setError(result.error);
      return;
    }
    setName('');
    setError('');
  }

  function saveEdit(id) {
    const result = updateSubdivision(id, draftName, draftUnit);
    if (result.error) {
      setEditError(result.error);
      return;
    }
    setEditingId('');
    setEditError('');
  }

  return (
    <div className="stack">
      <form className="card form-card compact" onSubmit={submit}>
        <div className="section-head">
          <div>
            <h2>Новое подразделение</h2>
            <p>Подразделение сразу привязывается к выбранной воинской части.</p>
          </div>
        </div>
        <div className="inline-form">
          <label className="field">
            <span>Название</span>
            <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Рота связи" />
            {error ? <small>{error}</small> : null}
          </label>
          <label className="field">
            <span>Воинская часть</span>
            <select value={unitId} onChange={(event) => setUnitId(event.target.value)}>
              <option value="">Выберите часть</option>
              {units.map((unit) => <option key={unit.id} value={unit.id}>{unit.name}</option>)}
            </select>
          </label>
          <button type="submit" className="btn btn-primary">Добавить подразделение</button>
        </div>
      </form>

      <section className="card table-card">
        <div className="section-head">
          <div>
            <h2>Подразделения</h2>
            <p>Выберите строку, чтобы привязать пользователей.</p>
          </div>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Название</th>
                <th>Воинская часть</th>
                <th>Пользователи</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {subdivisions.map((item) => {
                const active = selected?.id === item.id;
                return (
                  <tr key={item.id} className={active ? 'selected' : ''} onClick={() => setSelectedId(item.id)}>
                    <td>
                      {editingId === item.id ? (
                        <input value={draftName} onClick={(event) => event.stopPropagation()} onChange={(event) => setDraftName(event.target.value)} aria-label="Новое название подразделения" />
                      ) : item.name}
                    </td>
                    <td>
                      {editingId === item.id ? (
                        <select value={draftUnit} onClick={(event) => event.stopPropagation()} onChange={(event) => setDraftUnit(event.target.value)} aria-label="Воинская часть подразделения">
                          {units.map((unit) => <option key={unit.id} value={unit.id}>{unit.name}</option>)}
                        </select>
                      ) : (findUnit(units, item.unitId)?.name || '—')}
                    </td>
                    <td>{users.filter((user) => user.subdivisionId === item.id).length}</td>
                    <td onClick={(event) => event.stopPropagation()}>
                      <div className="row-actions">
                        {editingId === item.id ? (
                          <>
                            <button type="button" className="btn btn-primary btn-small" onClick={() => saveEdit(item.id)}>Сохранить</button>
                            <button type="button" className="btn btn-ghost btn-small" onClick={() => setEditingId('')}>Отмена</button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              className="icon-btn"
                              title="Редактировать"
                              aria-label="Редактировать подразделение"
                              onClick={() => {
                                setEditingId(item.id);
                                setDraftName(item.name);
                                setDraftUnit(item.unitId);
                                setEditError('');
                              }}
                            >
                              <Icon name="pencil" />
                            </button>
                            <button type="button" className="icon-btn danger" title="Удалить" aria-label="Удалить подразделение" onClick={() => setPending(item)}>
                              <Icon name="trash" />
                            </button>
                          </>
                        )}
                      </div>
                      {editingId === item.id && editError ? <small className="error-text">{editError}</small> : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {selected ? (
        <section className="card">
          <div className="section-head">
            <div>
              <h2>{selected.name}</h2>
              <p>{findUnit(units, selected.unitId)?.name} · сотрудников: {members.length}</p>
            </div>
          </div>
          <div className="inline-form">
            <label className="field">
              <span>Привязать пользователя</span>
              <select value={assignId} onChange={(event) => setAssignId(event.target.value)}>
                <option value="">Выберите пользователя</option>
                {candidates.map((user) => (
                  <option key={user.id} value={user.id}>{fullName(user)} · {user.position}</option>
                ))}
              </select>
            </label>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!assignId}
              onClick={() => {
                assignUser(assignId, selected.id);
                setAssignId('');
              }}
            >
              Привязать
            </button>
          </div>
          <ul className="plain-list">
            {members.map((user) => (
              <li key={user.id}>
                <div>
                  <strong>{fullName(user)}</strong>
                  <span>{user.rank} · {user.position} · {user.internalPhone || 'без внутреннего номера'}</span>
                </div>
              </li>
            ))}
            {members.length === 0 ? <li className="muted">В подразделении пока нет пользователей.</li> : null}
          </ul>
        </section>
      ) : null}

      {pending ? (
        <Modal
          title="Удалить подразделение"
          onClose={() => setPending(null)}
          footer={(
            <>
              <button type="button" className="btn btn-ghost" onClick={() => setPending(null)}>Отменить</button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  const removed = deleteSubdivision(pending.id);
                  if (removed && selected?.id === pending.id) setSelectedId('');
                  setPending(null);
                }}
              >
                Удалить
              </button>
            </>
          )}
        >
          <p>Удалить «{pending.name}»? Если в подразделении есть пользователи, сначала переназначьте их.</p>
        </Modal>
      ) : null}
    </div>
  );
}
