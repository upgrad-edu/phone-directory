import { useEffect } from 'react';

const ICONS = {
  home: <><path d="M4 10.5 12 4l8 6.5" /><path d="M6.5 9.5V20h11V9.5" /><path d="M10 20v-5h4v5" /></>,
  book: <><path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H20v16H7.5A2.5 2.5 0 0 0 5 21.5Z" /><path d="M5 5.5A2.5 2.5 0 0 1 7.5 8H20" /></>,
  'user-plus': <><circle cx="10" cy="8" r="3" /><path d="M4.5 19c.6-2.6 2.8-4 5.5-4s4.9 1.4 5.5 4" /><path d="M18 8v6M15 11h6" /></>,
  building: <><rect x="4" y="3" width="16" height="18" rx="1.5" /><path d="M8 7h2M12 7h2M8 11h2M12 11h2M8 15h2M12 15h2M10 21v-3h4v3" /></>,
  layers: <><path d="m12 4 8 4-8 4-8-4 8-4Z" /><path d="m4 12 8 4 8-4" /><path d="m4 16 8 4 8-4" /></>,
  users: <><circle cx="9" cy="8" r="3" /><path d="M3.8 19c.5-2.5 2.6-4 5.2-4s4.7 1.5 5.2 4" /><circle cx="17" cy="9" r="2.2" /><path d="M16 15.2c1.6.3 2.9 1.2 3.6 2.8" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M12 3.5v2.2M12 18.3v2.2M4.8 6.5l1.6 1.6M17.6 15.9l1.6 1.6M3.5 12h2.2M18.3 12h2.2M4.8 17.5l1.6-1.6M17.6 8.1l1.6-1.6" /></>,
  search: <><circle cx="11" cy="11" r="6" /><path d="m16 16 4 4" /></>,
  eye: <><path d="M2.5 12S6 6.5 12 6.5 21.5 12 21.5 12 18 17.5 12 17.5 2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="2.5" /></>,
  pencil: <><path d="M4 20h4l11-11-4-4L4 16v4Z" /><path d="m13 7 4 4" /></>,
  trash: <><path d="M5 7h14" /><path d="M9 7V5h6v2" /><path d="M7 7l1 13h8l1-13" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  x: <path d="m6 6 12 12M18 6 6 18" />,
  logout: <><path d="M10 5H6v14h4" /><path d="M11 12h9" /><path d="m16 8 4 4-4 4" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
};

export function Icon({ name }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}

export function Field({ label, optional, error, children }) {
  return (
    <label className="field">
      <span>
        {label}
        {optional ? <em> необязательно</em> : null}
      </span>
      {children}
      {error ? <small>{error}</small> : null}
    </label>
  );
}

export function Modal({ title, children, onClose, footer }) {
  useEffect(() => {
    function onKey(event) {
      if (event.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  return (
    <div className="backdrop" onMouseDown={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="modal-head">
          <h2 id="modal-title">{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Закрыть">
            <Icon name="x" />
          </button>
        </header>
        <div className="modal-body">{children}</div>
        {footer ? <footer className="modal-foot">{footer}</footer> : null}
      </div>
    </div>
  );
}

export function Forbidden({ onBack }) {
  return (
    <section className="card notice">
      <h2>Недостаточно прав</h2>
      <p>Раздел доступен администратору. Сотрудник может просматривать справочник и открывать карточки контактов.</p>
      <button type="button" className="btn btn-primary" onClick={onBack}>Открыть справочник</button>
    </section>
  );
}

export function Empty({ title, text }) {
  return (
    <div className="empty">
      <strong>{title}</strong>
      <p>{text}</p>
    </div>
  );
}
