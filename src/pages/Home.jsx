import { compareByName, findSubdivision, fullName, phoneCount, positionCount, userMatches } from '../data';
import { useDirectory } from '../store';
import { Icon } from '../ui';

export default function Home({ query, onQuery, onOpenDirectory, onView, onCreate, isAdmin }) {
  const { users, units, subdivisions } = useDirectory();
  const found = users
    .filter((user) => userMatches(user, query, units, subdivisions))
    .sort(compareByName);
  const recent = [...users].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 5);
  const stats = [
    { label: 'Пользователи', value: users.length },
    { label: 'Воинские подразделения', value: subdivisions.length },
    { label: 'Должности', value: positionCount(users) },
    { label: 'Телефонные номера', value: phoneCount(users) },
  ];

  return (
    <div className="stack">
      <section className="stats">
        {stats.map((item) => (
          <article className="stat" key={item.label}>
            <span>{item.label}</span>
            <strong>{item.value}</strong>
          </article>
        ))}
      </section>

      <section className="card search-card">
        <div className="section-head">
          <div>
            <h2>Поиск по справочнику</h2>
            <p>ФИО, воинское звание, должность или номер телефона</p>
          </div>
          {isAdmin ? (
            <button type="button" className="btn btn-primary" onClick={onCreate}>
              <Icon name="plus" />
              Добавить пользователя
            </button>
          ) : null}
        </div>
        <label className="search-large">
          <Icon name="search" />
          <input
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder="Начните вводить фамилию, звание, должность или телефон"
            aria-label="Поиск по ФИО, званию, должности и номеру телефона"
          />
        </label>
        {query.trim() ? (
          <div className="search-results">
            <div className="results-head">
              <span>Найдено: {found.length}</span>
              <button type="button" className="text-btn" onClick={onOpenDirectory}>Открыть в справочнике</button>
            </div>
            {found.slice(0, 6).map((user) => (
              <button type="button" className="result-row" key={user.id} onClick={() => onView(user)}>
                <span>
                  <strong>{fullName(user)}</strong>
                  <small>{user.rank} · {user.position}</small>
                </span>
                <em>{user.internalPhone || user.mobilePhone}</em>
              </button>
            ))}
            {found.length === 0 ? <p className="muted">Совпадений нет. Измените запрос или добавьте пользователя.</p> : null}
          </div>
        ) : null}
      </section>

      <section className="split">
        <article className="card">
          <h2>Последние изменения</h2>
          <ul className="plain-list">
            {recent.map((user) => (
              <li key={user.id}>
                <button type="button" onClick={() => onView(user)}>
                  <strong>{fullName(user)}</strong>
                  <span>{user.position} · {findSubdivision(subdivisions, user.subdivisionId)?.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </article>
        <article className="card">
          <h2>Состав по частям</h2>
          <ul className="bars">
            {units.map((unit) => {
              const count = users.filter((user) => user.unitId === unit.id).length;
              const width = users.length ? Math.max(8, Math.round((count / users.length) * 100)) : 0;
              return (
                <li key={unit.id}>
                  <div>
                    <span>{unit.name}</span>
                    <b>{count}</b>
                  </div>
                  <i style={{ width: `${width}%` }} />
                </li>
              );
            })}
          </ul>
          <p className="muted">Частей: {units.length}. Подразделений: {subdivisions.length}.</p>
        </article>
      </section>
    </div>
  );
}
