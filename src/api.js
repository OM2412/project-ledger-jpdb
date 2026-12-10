import { DATABASE, RELATION } from './domain.js?v=0.1.1';
export const API_ORIGIN = 'https://api.jsonpowerdb.com:5567';
export class JpdbError extends Error {
  constructor(message, status = 0) { super(message); this.name = 'JpdbError'; this.status = status; }
}
function parseData(data) {
  if (typeof data !== 'string') return data;
  try { return JSON.parse(data); } catch { throw new JpdbError('JsonPowerDB returned an unreadable record.'); }
}
// Only explicit missing-record/namespace messages count as absence. A generic
// 400 can mean a malformed request and must never enable an accidental create.
export function isMissing(response) {
  if (response.status === 404) return true;
  return response.status === 400 && /(?:no data found|(?:record|data) (?:is )?not found|(?:relation|database|db) .{0,80}(?:does not exist|not found)|(?:relation|database|db) (?:does not exist|not found))/i.test(String(response.message ?? ''));
}
export function createClient({ token, fetcher = fetch, timeoutMs = 12000 }) {
  async function request(path, body, allowMissing = false) {
    if (!token) throw new JpdbError('Add your development connection token in Connection settings.');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetcher(`${API_ORIGIN}${path}`, {
        method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
        credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store',
        signal: controller.signal,
        body: JSON.stringify({ token, dbName: DATABASE, rel: RELATION, ...body })
      });
      if (!response.ok) throw new JpdbError(`JsonPowerDB HTTP error (${response.status}). Check access and configuration.`, response.status);
      let result;
      try { result = await response.json(); } catch { throw new JpdbError('JsonPowerDB did not return valid JSON.'); }
      if (!result || !Number.isInteger(result.status)) throw new JpdbError('Unexpected JsonPowerDB response format.');
      if (allowMissing && isMissing(result)) return null;
      if (result.status !== 200) {
        if (result.status === 401 || result.status === 403) throw new JpdbError('Connection token was rejected. Check token permissions or reconnect.',result.status);
        // Do not echo server bodies: they may contain the submitted token/data.
        throw new JpdbError(`JsonPowerDB rejected the request (${result.status}). Check relation/index setup and access permissions.`,result.status);
      }
      return parseData(result.data);
    } catch (error) {
      if (error instanceof JpdbError) throw error;
      if (controller.signal.aborted) throw new JpdbError('Request timed out. For a write, the result may be unknown. Reset and look up the ID before retrying.');
      throw new JpdbError(path === '/api/irl' ? 'Lookup could not reach JsonPowerDB. Check connectivity, server availability or CORS; project details remain locked.' : 'Network request failed. Check connectivity/CORS. Before retrying this write, look up the ID; it may already have completed.');
    } finally { clearTimeout(timeout); }
  }
  return {
    async find(id) {
      const data = await request('/api/irl', { cmd: 'GET_BY_KEY', jsonStr: {'Project-ID':id} }, true);
      if (data === null) return null;
      if (!data || !data.record || !Number.isInteger(data.rec_no)) throw new JpdbError('Record response is incomplete; editing is disabled.');
      if (data.record['Project-ID'] !== id) throw new JpdbError('Returned project ID does not match the requested ID.');
      return { record: data.record, recNo: data.rec_no };
    },
    async insert(record) {
      return request('/api/iml/set',{cmd:'SET',type:'PUT',primaryKey:'Project-ID',jsonStr:record});
    },
    async update(record) {
      return request('/api/iml/set',{cmd:'SET',type:'UPDATE',primaryKey:'Project-ID',jsonStr:record});
    }
  };
}
export function createDemoClient() {
  let nextRecord = 2;
  const records = new Map([['DEMO-101', {recNo:1,record:{'Project-ID':'DEMO-101','Project-Name':'Campus project register','Assigned-To':'Demo team','Assignment-Date':'2026-12-10',Deadline:'2026-12-20'}}]]);
  return {
    async find(id) { return records.has(id) ? structuredClone(records.get(id)) : null; },
    async insert(record) {
      if (records.has(record['Project-ID'])) throw new JpdbError('This demo ID already exists. Reset and look it up.');
      records.set(record['Project-ID'], {recNo:nextRecord++,record:structuredClone(record)});
    },
    async update(record) {
      const previous = records.get(record['Project-ID']);
      if (!previous) throw new JpdbError('This demo record no longer exists.');
      records.set(record['Project-ID'],{...previous,record:structuredClone(record)});
    }
  };
}
