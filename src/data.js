export const STORAGE_KEY = 'mil-directory-v1';
export const SESSION_KEY = 'mil-directory-session';

export const RANKS = [
  'Рядовой',
  'Ефрейтор',
  'Младший сержант',
  'Сержант',
  'Старший сержант',
  'Старшина',
  'Прапорщик',
  'Старший прапорщик',
  'Младший лейтенант',
  'Лейтенант',
  'Старший лейтенант',
  'Капитан',
  'Майор',
  'Подполковник',
  'Полковник',
  'Гражданский персонал',
];

export const ACCOUNTS = [
  { login: 'admin', password: 'admin', role: 'admin', displayName: 'Администратор' },
  { login: 'user', password: 'user', role: 'user', displayName: 'Сотрудник' },
];

export function uid() {
  if (globalThis.crypto?.randomUUID) return crypto.randomUUID();
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function fullName(user) {
  return [user.lastName, user.firstName, user.middleName].filter(Boolean).join(' ');
}

export function digits(value) {
  return String(value || '').replace(/\D/g, '');
}

export function formatMobile(value) {
  const raw = digits(value);
  let national = raw;
  if (national.length === 11 && (national[0] === '7' || national[0] === '8')) {
    national = national.slice(1);
  }
  if (national.length !== 10) return String(value || '').trim();
  return `+7 (${national.slice(0, 3)}) ${national.slice(3, 6)}-${national.slice(6, 8)}-${national.slice(8)}`;
}

export function emptyUserForm() {
  return {
    lastName: '',
    firstName: '',
    middleName: '',
    rank: '',
    position: '',
    unitId: '',
    subdivisionId: '',
    internalPhone: '',
    mobilePhone: '',
  };
}

export function userToForm(user) {
  return {
    lastName: user.lastName || '',
    firstName: user.firstName || '',
    middleName: user.middleName || '',
    rank: user.rank || '',
    position: user.position || '',
    unitId: user.unitId || '',
    subdivisionId: user.subdivisionId || '',
    internalPhone: user.internalPhone || '',
    mobilePhone: user.mobilePhone || '',
  };
}

const NAME_RE = /^[A-Za-zА-Яа-яЁё][A-Za-zА-Яа-яЁё\-\s]{1,59}$/;

export function validateUser(form) {
  const errors = {};
  if (!NAME_RE.test(form.lastName.trim())) errors.lastName = 'Укажите фамилию';
  if (!NAME_RE.test(form.firstName.trim())) errors.firstName = 'Укажите имя';
  if (form.middleName.trim() && !NAME_RE.test(form.middleName.trim())) {
    errors.middleName = 'Проверьте отчество';
  }
  if (!form.rank) errors.rank = 'Выберите звание';
  if (form.position.trim().length < 2) errors.position = 'Укажите должность';
  if (!form.unitId) errors.unitId = 'Выберите воинскую часть';
  if (!form.subdivisionId) errors.subdivisionId = 'Выберите подразделение';

  const internal = form.internalPhone.trim();
  const mobile = form.mobilePhone.trim();
  if (internal && (digits(internal).length < 2 || digits(internal).length > 8 || !/^[\d\s-]+$/.test(internal))) {
    errors.internalPhone = 'Внутренний номер: от 2 до 8 цифр';
  }
  if (mobile) {
    const mobileDigits = digits(mobile);
    const valid = (mobileDigits.length === 11 && (mobileDigits[0] === '7' || mobileDigits[0] === '8')) || mobileDigits.length === 10;
    if (!valid) errors.mobilePhone = 'Формат: +7 (900) 000-00-00';
  }
  if (!internal && !mobile && !errors.internalPhone) {
    errors.internalPhone = 'Укажите хотя бы один номер';
  }
  return errors;
}

export function normalizeUser(form) {
  return {
    lastName: form.lastName.trim(),
    firstName: form.firstName.trim(),
    middleName: form.middleName.trim(),
    rank: form.rank,
    position: form.position.trim(),
    unitId: form.unitId,
    subdivisionId: form.subdivisionId,
    internalPhone: form.internalPhone.trim(),
    mobilePhone: form.mobilePhone.trim() ? formatMobile(form.mobilePhone) : '',
  };
}

function person(id, lastName, firstName, middleName, rank, position, unitId, subdivisionId, internalPhone, mobilePhone, ageDays) {
  const stamp = Date.now() - ageDays * 86400000;
  return {
    id,
    lastName,
    firstName,
    middleName,
    rank,
    position,
    unitId,
    subdivisionId,
    internalPhone,
    mobilePhone,
    createdAt: stamp,
    updatedAt: stamp,
  };
}

export function seedState() {
  return {
    units: [
      { id: 'unit-sever', name: 'в/ч 45120' },
      { id: 'unit-center', name: 'в/ч 67210' },
    ],
    subdivisions: [
      { id: 'sub-hq', name: 'Штаб', unitId: 'unit-sever' },
      { id: 'sub-signal', name: 'Рота связи', unitId: 'unit-sever' },
      { id: 'sub-auto', name: 'Автомобильный взвод', unitId: 'unit-sever' },
      { id: 'sub-med', name: 'Медицинский пункт', unitId: 'unit-sever' },
      { id: 'sub-hr', name: 'Отдел кадров', unitId: 'unit-center' },
      { id: 'sub-fin', name: 'Финансовая служба', unitId: 'unit-center' },
      { id: 'sub-guard', name: 'Караульная рота', unitId: 'unit-center' },
    ],
    users: [
      person('user-1', 'Соколов', 'Андрей', 'Викторович', 'Полковник', 'Командир воинской части', 'unit-sever', 'sub-hq', '10-01', '+7 (900) 111-22-33', 12),
      person('user-2', 'Орлова', 'Марина', 'Сергеевна', 'Подполковник', 'Начальник штаба', 'unit-sever', 'sub-hq', '10-02', '+7 (900) 444-55-66', 11),
      person('user-3', 'Фёдорова', 'Анна', 'Михайловна', 'Старший лейтенант', 'Помощник начальника штаба', 'unit-sever', 'sub-hq', '10-15', '+7 (916) 777-00-21', 6),
      person('user-4', 'Кузнецов', 'Илья', 'Петрович', 'Майор', 'Начальник связи', 'unit-sever', 'sub-signal', '21-10', '+7 (916) 123-00-11', 9),
      person('user-5', 'Волков', 'Павел', 'Андреевич', 'Капитан', 'Командир роты связи', 'unit-sever', 'sub-signal', '21-11', '', 8),
      person('user-6', 'Морозов', 'Денис', 'Олегович', 'Старший сержант', 'Начальник автомобильной службы', 'unit-sever', 'sub-auto', '31-04', '+7 (926) 000-11-22', 7),
      person('user-7', 'Белова', 'Елена', 'Игоревна', 'Гражданский персонал', 'Фельдшер', 'unit-sever', 'sub-med', '14-20', '+7 (903) 111-22-44', 5),
      person('user-8', 'Новиков', 'Сергей', 'Дмитриевич', 'Майор', 'Начальник отдела кадров', 'unit-center', 'sub-hr', '12-01', '+7 (915) 000-22-33', 10),
      person('user-9', 'Павлова', 'Ольга', 'Николаевна', 'Гражданский персонал', 'Делопроизводитель', 'unit-center', 'sub-hr', '12-08', '+7 (903) 777-88-99', 4),
      person('user-10', 'Егоров', 'Артём', 'Васильевич', 'Капитан', 'Начальник финансовой службы', 'unit-center', 'sub-fin', '15-02', '+7 (926) 111-44-55', 3),
      person('user-11', 'Лебедев', 'Никита', 'Романович', 'Лейтенант', 'Командир караульной роты', 'unit-center', 'sub-guard', '40-01', '+7 (909) 555-66-77', 2),
      person('user-12', 'Смирнов', 'Иван', 'Алексеевич', 'Сержант', 'Начальник караула', 'unit-center', 'sub-guard', '40-14', '', 1),
    ],
    settings: {
      systemName: 'Телефонный справочник',
      organization: 'Воинская часть',
    },
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const data = JSON.parse(raw);
    if (!Array.isArray(data.users) || !Array.isArray(data.units) || !Array.isArray(data.subdivisions)) {
      return seedState();
    }
    const fallback = seedState();
    return {
      users: data.users,
      units: data.units,
      subdivisions: data.subdivisions,
      settings: { ...fallback.settings, ...(data.settings || {}) },
    };
  } catch {
    return seedState();
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    if (session?.role !== 'admin' && session?.role !== 'user') return null;
    return session;
  } catch {
    return null;
  }
}

export function saveSession(session) {
  if (!session) localStorage.removeItem(SESSION_KEY);
  else localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function phoneCount(users) {
  return users.reduce((count, user) => {
    return count + (user.internalPhone?.trim() ? 1 : 0) + (user.mobilePhone?.trim() ? 1 : 0);
  }, 0);
}

export function positionCount(users) {
  return new Set(users.map((user) => user.position?.trim()).filter(Boolean)).size;
}

export function findUnit(units, id) {
  return units.find((unit) => unit.id === id);
}

export function findSubdivision(subdivisions, id) {
  return subdivisions.find((item) => item.id === id);
}

export function userMatches(user, query, units, subdivisions) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;
  const unitName = findUnit(units, user.unitId)?.name || '';
  const subdivisionName = findSubdivision(subdivisions, user.subdivisionId)?.name || '';
  const text = [fullName(user), user.rank, user.position, unitName, subdivisionName, user.internalPhone, user.mobilePhone]
    .join(' ')
    .toLowerCase();
  if (text.includes(normalized)) return true;
  const queryDigits = digits(normalized);
  if (queryDigits.length >= 2) {
    return digits(`${user.internalPhone || ''}${user.mobilePhone || ''}`).includes(queryDigits);
  }
  return false;
}

export function compareByName(a, b) {
  return fullName(a).localeCompare(fullName(b), 'ru');
}
