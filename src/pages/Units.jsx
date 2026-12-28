import { useState } from 'react';
import { useDirectory } from '../store';
import { Icon, Modal } from '../ui';

export default function Units() {
  const { units, subdivisions, users, addUnit, updateUnit, deleteUnit } = useDirectory();
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState('');
  const [draft, setDraft] = useState('');
  const [editError, setEditError] = useState('');
  const [pending, setPending] = useState(null);

  function submit(event) {
    event.preventDefault();
    const result = addUnit(name);
    if (result.error) {
      setError(result.error);
      return;
    }
    setName('');
    setError('');
  }

  function saveEdit(id) {
    const result = updateUnit(id, draft);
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
            <h2>Новая воинская часть</h2>
            <p>Название используется в карточке пользователя и в справочнике.</p>
          </div>
        </div>
        <div className="inline-form">
          <label className="field">
            <span>Название</span>
            <input value={name} onChange={(event) => setName(event.target.value)} placeholder="в/ч 00000" />
            {error ? <small>{error}</small> : null}
          </label>
          <button type="submit" className="btn btn-primary">Добавить часть</button>
        </div>
      </form>

      <section className="card table-card">
        <div className="section-head">
          <div>
            <h2>Воинские части</h2>
            <p>Всего: {units.length}</p>
          </div>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Название</th>
                <th>Подразделения</th>
                <th>Пользователи</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {units.map((unit) => (
                <tr key={unit.id}>
                  <td>
                    {editingId === unit.id ? (
                      <div className="inline-edit">
                        <input value={draft} onChange={(event) => setDraft(event.target.value)} aria-label="Новое название части" />
                        {editError ? <small className="error-text">{editError}</small> : null}
                      </div>
                    ) : unit.name}
                  </td>
                  <td>{subdivisions.filter((item) => item.unitId === unit.id).length}</td>
                  <td>{users.filter((user) => user.unitId === unit.id).length}</td>
                  <td>
                    <div className="row-actions">
                      {editingId === unit.id ? (
                        <>
                          <button type="button" className="btn btn-primary btn-small" onClick={() => saveEdit(unit.id)}>Сохранить</button>
                          <button type="button" className="btn btn-ghost btn-small" onClick={() => { setEditingId(''); setEditError(''); }}>Отмена</button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="icon-btn"
                            title="Редактировать"
                            aria-label="Редактировать название"
                            onClick={() => { setEditingId(unit.id); setDraft(unit.name); setEditError(''); }}
                          >
                            <Icon name="pencil" />
                          </button>
                          <button type="button" className="icon-btn danger" title="Удалить" aria-label="Удалить часть" onClick={() => setPending(unit)}>
                            <Icon name="trash" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {pending ? (
        <Modal
          title="Удалить воинскую часть"
          onClose={() => setPending(null)}
          footer={(
            <>
              <button type="button" className="btn btn-ghost" onClick={() => setPending(null)}>Отменить</button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  deleteUnit(pending.id);
                  setPending(null);
                }}
              >
                Удалить
              </button>
            </>
          )}
        >
          <p>Удалить «{pending.name}»? Часть с подразделениями или пользователями удалить нельзя.</p>
        </Modal>
      ) : null}
    </div>
  );
}
