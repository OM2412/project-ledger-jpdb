export const DATABASE = 'COLLEGE-DB';
export const RELATION = 'PROJECT-TABLE';
export const FIELDS = ['Project-ID', 'Project-Name', 'Assigned-To', 'Assignment-Date', 'Deadline'];
export function normalize(input) {
  return Object.fromEntries(FIELDS.map(key => [key, String(input[key] ?? '').trim()]));
}
export function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value && Number(value.slice(0,4)) > 0;
}
export function validateId(value) {
  return /^[A-Za-z0-9_-]{1,40}$/.test(value) ? '' : 'Use 1-40 letters, numbers, hyphens or underscores.';
}
export function validate(input) {
  const data = normalize(input), errors = {};
  for (const field of FIELDS) if (!data[field]) errors[field] = 'This field is required.';
  if (data['Project-ID'] && validateId(data['Project-ID'])) errors['Project-ID'] = validateId(data['Project-ID']);
  for (const [field,max] of [['Project-Name',120],['Assigned-To',100]]) {
    if (data[field].length > max) errors[field] = `Use ${max} characters or fewer.`;
  }
  for (const field of ['Assignment-Date','Deadline']) {
    if (data[field] && !validDate(data[field])) errors[field] = 'Enter a valid calendar date.';
  }
  if (validDate(data['Assignment-Date']) && validDate(data.Deadline) && data.Deadline < data['Assignment-Date']) {
    errors.Deadline = 'Deadline cannot be before the assignment date.';
  }
  return { data, errors, valid: Object.keys(errors).length === 0 };
}
export function durationDays(input) {
  if (!validDate(input['Assignment-Date']) || !validDate(input.Deadline)) return null;
  const difference = (Date.parse(input.Deadline) - Date.parse(input['Assignment-Date'])) / 86400000;
  return difference < 0 ? null : difference;
}
export function controls(mode, busy = false) {
  return {
    id: !busy && mode === 'idle', details: !busy && ['create','edit'].includes(mode),
    save: !busy && mode === 'create', update: !busy && mode === 'edit',
    reset: !busy && ['create','edit'].includes(mode)
  };
}
