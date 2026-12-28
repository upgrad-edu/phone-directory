import { useEffect, useState } from 'react';
import { ACCOUNTS, findSubdivision, findUnit, formatMobile, fullName, loadSession, saveSession } from './data';
import Directory from './pages/Directory';
import Home from './pages/Home';
import Settings from './pages/Settings';
import Subdivisions from './pages/Subdivisions';
import Units from './pages/Units';
import UserForm from './pages/UserForm';
import { DirectoryProvider, useDirectory } from './store';
import { Forbidden, Icon, Modal } from './ui';

const NAV = [
  { id: 'home', label: 'Главная', icon: 'home' },
  { id: 'directory', label: 'Телефонный справочник', icon: 'book' },
  { id: 'form', label: 'Добавить пользователя', icon: 'user-plus', admin: true },
  { id: 'units', label: 'Воинские части', icon: 'building', admin: true },
  { id: 'subdivisions', label: 'Подразделения', icon: 'layers', admin: true },
  { id: 'users', label: 'Управление пользователями', icon: 'users', admin: true },
  { id: 'settings', label: 'Настройки', icon: 'settings' },
];

const TITLES = {
  home: 'Главная',
  directory: 'Телефонный справочник',
  form: 'Добавить пользователя',
  units: 'Воинские части',
  subdivisions: 'Подразделения',
  users: 'Управление пользователями',
  settings: 'Настройки',
};

function Login({ onLogin }) {
  const [login, setLogin] = useState('admin');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  function submit(event) {
    event.preventDefault();
    const account = ACCOUNTS.find((item) => item.login === login.trim() && item.password === password);
    if (!account) {
      setError('Неверный логин или пароль');
      return;
    }
    onLogin({ login: account.login, role: account.role, displayName: account.displayName });
  }

  return (
    <main className="login-screen">
      <form className="login-card" onSubmit={submit}>
        <div className="brand-mark">ТС</div>
        <h1>Телефонный справочник</h1>
        <p>Административная система контактов воинской части</p>
        <label className="field">
          <span>Логин</span>
          <input value={login} onChange={(event) => setLogin(event.target.value)} autoComplete="username" />
        </label>
        <label className="field">
          <span>Пароль</span>
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" />
        </label>
        {error ? <small className="error-text">{error}</small> : null}
        <button type="submit" className="btn btn-primary btn-wide">Войти</button>
        <div className="login-hints">
          <span>Администратор: admin / admin</span>
          <span>Сотрудник: user / user</span>
        </div>
      </form>
    </main>
  );
}

function UserDialog({ user, onClose }) {
  const { units, subdivisions } = useDirectory();
  if (!user) return null;
  const rows = [
    ['ФИО', fullName(user)],
    ['Воинское звание', user.rank],
    ['Должность', user.position],
    ['Воинская часть', findUnit(units, user.unitId)?.name || '—'],
    ['Подразделение', findSubdivision(subdivisions, user.subdivisionId)?.name || '—'],
    ['Внутренний номер', user.internalPhone || '—'],
    ['Мобильный номер', user.mobilePhone ? formatMobile(user.mobilePhone) : '—'],
  ];
  return (
    <Modal title="Карточка пользователя" onClose={onClose} footer={<button type="button" className="btn btn-primary" onClick={onClose}>Закрыть</button>}>
      <dl className="details">
        {rows.map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>
    </Modal>
  );
}

function Shell() {
  const directory = useDirectory();
  const [session, setSession] = useState(loadSession);
  const [page, setPage] = useState('home');
  const [query, setQuery] = useState('');
  const [editId, setEditId] = useState(null);
  const [navOpen, setNavOpen] = useState(false);
  const [viewUser, setViewUser] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    document.title = `${TITLES[page]} — ${directory.settings.systemName}`;
  }, [page, directory.settings.systemName]);

  function login(next) {
    saveSession(next);
    setSession(next);
    setPage('home');
  }

  function logout() {
    saveSession(null);
    setSession(null);
    setNavOpen(false);
  }

  function openPage(id) {
    if (id === 'form') setEditId(null);
    setPage(id);
    setNavOpen(false);
  }

  if (!session) return <Login onLogin={login} />;

  const isAdmin = session.role === 'admin';
  const restricted = !isAdmin && ['form', 'units', 'subdivisions', 'users'].includes(page);

  return (
    <div className="app">
      <aside className={navOpen ? 'sidebar open' : 'sidebar'}>
        <div className="brand">
          <div className="brand-mark">ТС</div>
          <div>
            <strong>{directory.settings.systemName}</strong>
            <span>{directory.settings.organization}</span>
          </div>
        </div>
        <nav className="nav">
          {NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              className={page === item.id ? 'nav-item active' : 'nav-item'}
              aria-current={page === item.id ? 'page' : undefined}
              onClick={() => openPage(item.id)}
            >
              <Icon name={item.icon} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-foot">
          <span className={isAdmin ? 'role admin' : 'role'}>{isAdmin ? 'Администратор' : 'Просмотр'}</span>
          <b>{session.displayName}</b>
        </div>
      </aside>
      {navOpen ? <button type="button" className="scrim" aria-label="Закрыть меню" onClick={() => setNavOpen(false)} /> : null}

      <div className="workspace">
        <header className="topbar">
          <button type="button" className="icon-btn menu-btn" aria-label="Открыть меню" onClick={() => setNavOpen(true)}>
            <Icon name="menu" />
          </button>
          <div>
            <h1>{page === 'form' && editId ? 'Редактирование пользователя' : TITLES[page]}</h1>
          </div>
          <div className="top-actions">
            <span className="who">{session.displayName}</span>
            <button type="button" className="btn btn-ghost btn-small" onClick={logout}>
              <Icon name="logout" />
              Выйти
            </button>
          </div>
        </header>
        <main className="content">
          {restricted ? <Forbidden onBack={() => openPage('directory')} /> : null}
          {!restricted && page === 'home' ? (
            <Home
              query={query}
              onQuery={setQuery}
              onOpenDirectory={() => openPage('directory')}
              onView={setViewUser}
              onCreate={() => openPage('form')}
              isAdmin={isAdmin}
            />
          ) : null}
          {!restricted && page === 'directory' ? (
            <Directory
              title="Телефонный справочник"
              lead="Контакты военнослужащих и сотрудников."
              query={query}
              onQuery={setQuery}
              isAdmin={isAdmin}
              onCreate={() => openPage('form')}
              onView={setViewUser}
              onEdit={(user) => { setEditId(user.id); setPage('form'); }}
              onDelete={setDeleteTarget}
            />
          ) : null}
          {!restricted && page === 'form' ? (
            <UserForm
              key={editId || 'new'}
              editId={editId}
              onCancel={() => openPage(editId ? 'users' : 'directory')}
              onSaved={() => openPage('directory')}
            />
          ) : null}
          {!restricted && page === 'units' ? <Units /> : null}
          {!restricted && page === 'subdivisions' ? <Subdivisions /> : null}
          {!restricted && page === 'users' ? (
            <Directory
              title="Управление пользователями"
              lead="Добавление, изменение и удаление записей."
              query={query}
              onQuery={setQuery}
              isAdmin
              onCreate={() => openPage('form')}
              onView={setViewUser}
              onEdit={(user) => { setEditId(user.id); setPage('form'); }}
              onDelete={setDeleteTarget}
            />
          ) : null}
          {!restricted && page === 'settings' ? <Settings session={session} onLogout={logout} /> : null}
        </main>
      </div>

      <UserDialog user={viewUser} onClose={() => setViewUser(null)} />
      {deleteTarget ? (
        <Modal
          title="Удалить пользователя"
          onClose={() => setDeleteTarget(null)}
          footer={(
            <>
              <button type="button" className="btn btn-ghost" onClick={() => setDeleteTarget(null)}>Отменить</button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  directory.deleteUser(deleteTarget.id);
                  setDeleteTarget(null);
                }}
              >
                Удалить
              </button>
            </>
          )}
        >
          <p>Удалить запись {fullName(deleteTarget)}? Восстановить её можно только из резервной копии.</p>
        </Modal>
      ) : null}

      <div className="toasts" aria-live="polite">
        {directory.toasts.map((toast) => (
          <button type="button" key={toast.id} className={`toast ${toast.tone}`} onClick={() => directory.dismissToast(toast.id)}>
            {toast.message}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <DirectoryProvider>
      <Shell />
    </DirectoryProvider>
  );
}
