import { useMemo, useState } from 'react';
import { compareByName, findSubdivision, findUnit, formatMobile, fullName, userMatches } from '../data';
import { useDirectory } from '../store';
import { Empty, Icon } from '../ui';

export function UserTable({ users, isAdmin, onView, onEdit, onDelete }) {
  const { units, subdivisions } = useDirectory();
  if (users.length === 0) {
    return <Empty title="Записей нет" text="Измените условия поиска или добавьте пользователя." />;
  }

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th className="num">№</th>
            <th>ФИО</th>
            <th>Воинское звание</th>
            <th>Должность</th>
            <th>Воинская часть</th>
            <th>Подразделение</th>
            <th>Телефон</th>
            <th>Действия</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user, index) => (
            <tr key={user.id}>
              <td className="num">{index + 1}</td>
              <td className="name">{fullName(user)}</td>
              <td>{user.rank}</td>
              <td>{user.position}</td>
              <td>{findUnit(units, user.unitId)?.name || '—'}</td>
              <td>{findSubdivision(subdivisions, user.subdivisionId)?.name || '—'}</td>
              <td>
                <div className="phones">
                  {user.internalPhone ? <span>{user.internalPhone}</span> : null}
                  {user.mobilePhone ? <a href={`tel:${user.mobilePhone.replace(/[^\d+]/g, '')}`}>{formatMobile(user.mobilePhone)}</a> : null}
                  {!user.internalPhone && !user.mobilePhone ? '—' : null}
                </div>
              </td>
              <td>
                <div className="row-actions">
                  <button type="button" className="icon-btn" title="Просмотр" aria-label="Просмотр" onClick={() => onView(user)}>
                    <Icon name="eye" />
                  </button>
                  {isAdmin ? (
                    <>
                      <button type="button" className="icon-btn" title="Редактировать" aria-label="Редактировать" onClick={() => onEdit(user)}>
                        <Icon name="pencil" />
                      </button>
                      <button type="button" className="icon-btn danger" title="Удалить" aria-label="Удалить" onClick={() => onDelete(user)}>
                        <Icon name="trash" />
                      </button>
                    </>
                  ) : null}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Directory({
  query,
  onQuery,
  isAdmin,
  onCreate,
  onView,
  onEdit,
  onDelete,
  title,
  lead,
}) {
  const { users, units, subdivisions } = useDirectory();
  const [unitId, setUnitId] = useState('');
  const [subdivisionId, setSubdivisionId] = useState('');
  const [rank, setRank] = useState('');

  const subdivisionOptions = subdivisions.filter((item) => !unitId || item.unitId === unitId);
  const ranks = [...new Set(users.map((user) => user.rank).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ru'));

  const visible = useMemo(() => users
    .filter((user) => userMatches(user, query, units, subdivisions))
    .filter((user) => !unitId || user.unitId === unitId)
    .filter((user) => !subdivisionId || user.subdivisionId === subdivisionId)
    .filter((user) => !rank || user.rank === rank)
    .sort(compareByName), [users, query, units, subdivisions, unitId, subdivisionId, rank]);

  return (
    <section className="card table-card">
      <div className="section-head">
        <div>
          <h2>{title}</h2>
          <p>{lead} Показано: {visible.length}</p>
        </div>
        {isAdmin ? (
          <button type="button" className="btn btn-primary" onClick={onCreate}>
            <Icon name="plus" />
            Добавить пользователя
          </button>
        ) : null}
      </div>
      <div className="filters">
        <label className="search-compact">
          <Icon name="search" />
          <input
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder="ФИО, звание, должность, телефон"
            aria-label="Поиск по справочнику"
          />
        </label>
        <select
          value={unitId}
          aria-label="Фильтр по воинской части"
          onChange={(event) => {
            setUnitId(event.target.value);
            setSubdivisionId('');
          }}
        >
          <option value="">Все части</option>
          {units.map((unit) => <option key={unit.id} value={unit.id}>{unit.name}</option>)}
        </select>
        <select value={subdivisionId} aria-label="Фильтр по подразделению" onChange={(event) => setSubdivisionId(event.target.value)}>
          <option value="">Все подразделения</option>
          {subdivisionOptions.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        <select value={rank} aria-label="Фильтр по званию" onChange={(event) => setRank(event.target.value)}>
          <option value="">Все звания</option>
          {ranks.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </div>
      <UserTable users={visible} isAdmin={isAdmin} onView={onView} onEdit={onEdit} onDelete={onDelete} />
    </section>
  );
}
