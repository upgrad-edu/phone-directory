import { useMemo, useState } from 'react';
import { RANKS, emptyUserForm, userToForm, validateUser } from '../data';
import { useDirectory } from '../store';
import { Field } from '../ui';

export default function UserForm({ editId, onCancel, onSaved }) {
  const { users, units, subdivisions, addUser, updateUser } = useDirectory();
  const existing = users.find((user) => user.id === editId);
  const [form, setForm] = useState(() => (existing ? userToForm(existing) : emptyUserForm()));
  const [errors, setErrors] = useState({});

  const positions = useMemo(
    () => [...new Set(users.map((user) => user.position).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ru')),
    [users],
  );
  const subdivisionOptions = subdivisions.filter((item) => item.unitId === form.unitId);

  function update(field, value) {
    setForm((current) => {
      const next = { ...current, [field]: value };
      if (field === 'unitId' && !subdivisions.some((item) => item.unitId === value && item.id === current.subdivisionId)) {
        next.subdivisionId = '';
      }
      return next;
    });
  }

  function submit(event) {
    event.preventDefault();
    const nextErrors = validateUser(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    if (existing) updateUser(existing.id, form);
    else addUser(form);
    onSaved();
  }

  if (editId && !existing) {
    return (
      <section className="card notice">
        <h2>Запись не найдена</h2>
        <p>Пользователь уже удалён из справочника.</p>
        <button type="button" className="btn btn-primary" onClick={onCancel}>Вернуться</button>
      </section>
    );
  }

  return (
    <form className="card form-card" onSubmit={submit} noValidate>
      <div className="section-head">
        <div>
          <h2>{existing ? 'Редактирование пользователя' : 'Новый пользователь'}</h2>
          <p>Обязательные поля отмечены без пометки. Отчество можно не заполнять.</p>
        </div>
      </div>

      <fieldset>
        <legend>Личные данные</legend>
        <div className="form-grid">
          <Field label="Фамилия" error={errors.lastName}>
            <input value={form.lastName} onChange={(event) => update('lastName', event.target.value)} autoComplete="family-name" />
          </Field>
          <Field label="Имя" error={errors.firstName}>
            <input value={form.firstName} onChange={(event) => update('firstName', event.target.value)} autoComplete="given-name" />
          </Field>
          <Field label="Отчество" optional error={errors.middleName}>
            <input value={form.middleName} onChange={(event) => update('middleName', event.target.value)} autoComplete="additional-name" />
          </Field>
        </div>
      </fieldset>

      <fieldset>
        <legend>Служебные сведения</legend>
        <div className="form-grid">
          <Field label="Воинское звание" error={errors.rank}>
            <select value={form.rank} onChange={(event) => update('rank', event.target.value)}>
              <option value="">Выберите звание</option>
              {RANKS.map((rank) => <option key={rank} value={rank}>{rank}</option>)}
            </select>
          </Field>
          <Field label="Должность" error={errors.position}>
            <input list="positions" value={form.position} onChange={(event) => update('position', event.target.value)} />
            <datalist id="positions">
              {positions.map((position) => <option key={position} value={position} />)}
            </datalist>
          </Field>
          <Field label="Воинская часть" error={errors.unitId}>
            <select value={form.unitId} onChange={(event) => update('unitId', event.target.value)}>
              <option value="">Выберите часть</option>
              {units.map((unit) => <option key={unit.id} value={unit.id}>{unit.name}</option>)}
            </select>
          </Field>
          <Field label="Подразделение" error={errors.subdivisionId}>
            <select value={form.subdivisionId} onChange={(event) => update('subdivisionId', event.target.value)} disabled={!form.unitId}>
              <option value="">{form.unitId ? 'Выберите подразделение' : 'Сначала выберите часть'}</option>
              {subdivisionOptions.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </Field>
        </div>
      </fieldset>

      <fieldset>
        <legend>Контакты</legend>
        <div className="form-grid">
          <Field label="Внутренний телефонный номер" error={errors.internalPhone}>
            <input value={form.internalPhone} inputMode="numeric" placeholder="10-01" onChange={(event) => update('internalPhone', event.target.value)} />
          </Field>
          <Field label="Мобильный номер" error={errors.mobilePhone}>
            <input value={form.mobilePhone} inputMode="tel" placeholder="+7 (900) 000-00-00" onChange={(event) => update('mobilePhone', event.target.value)} />
          </Field>
        </div>
      </fieldset>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary">Сохранить пользователя</button>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Отменить</button>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => {
            setForm(emptyUserForm());
            setErrors({});
          }}
        >
          Очистить форму
        </button>
      </div>
    </form>
  );
}
