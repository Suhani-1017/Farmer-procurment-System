import { supabase, STATUS_FLOW } from '../lib/supabaseClient';

const SESSION_KEY = 'kisansetu_farmer';

/* ------------------------------------------------------------------ */
/* Session helpers (sessionStorage stays on-device by design)         */
/* ------------------------------------------------------------------ */

export function setSession(farmer) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify({ id: farmer.id, name: farmer.name }));
  window.dispatchEvent(new CustomEvent('kisansetu:session'));
}

export function getSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearSession() {
  sessionStorage.removeItem(SESSION_KEY);
}

/* ------------------------------------------------------------------ */
/* Row shapers - map DB rows to the shape the UI expects              */
/* ------------------------------------------------------------------ */

function shapeCrop(c) {
  return {
    id: c.id,
    name: c.name,
    hindiName: c.hindi_name,
    season: c.season,
    minPrice: c.min_price,
    unit: c.unit,
  };
}

function shapeCentre(c) {
  return {
    id: c.id,
    name: c.name,
    district: c.district,
    state: c.state,
    capacity: c.capacity,
  };
}

function shapeSchedule(s, cropMap, centreMap) {
  const crop = cropMap[s.crop_id];
  const centre = centreMap[s.centre_id];
  return {
    id: s.id,
    crop: crop ? crop.name : '',
    cropId: s.crop_id,
    centre: centre ? centre.name : '',
    centreId: s.centre_id,
    date: s.proc_date,
    slots: s.slots,
    booked: s.booked,
    window: s.time_window,
  };
}

function shapeFarmer(f) {
  return {
    id: f.id,
    name: f.name,
    mobile: f.mobile,
    village: f.village,
    district: f.district,
    state: f.state,
    preferredLanguage: f.preferred_language,
    landHolding: Number(f.land_holding),
    password: f.password,
  };
}

function shapeApplication(a) {
  return {
    id: a.id,
    farmerId: a.farmer_id,
    farmerName: a.farmer_name,
    crop: a.crop_name,
    cropId: a.crop_id,
    centre: a.centre_name,
    centreId: a.centre_id,
    scheduleId: a.schedule_id,
    quantity: Number(a.quantity),
    unit: a.unit,
    tokenNo: a.token_no,
    status: a.status,
    submittedOn: a.submitted_on,
    appointmentDate: a.appointment_date,
    appointmentTime: a.appointment_time,
    paymentAmount: a.payment_amount ?? null,
  };
}

/* ------------------------------------------------------------------ */
/* Static reference data - crops, centres, schedule, announcements    */
/* ------------------------------------------------------------------ */

export async function getCrops() {
  const { data, error } = await supabase.from('crops').select('*').order('name');
  if (error) throw error;
  return (data || []).map(shapeCrop);
}

export async function getCentres() {
  const { data, error } = await supabase.from('centres').select('*').order('name');
  if (error) throw error;
  return (data || []).map(shapeCentre);
}

export async function getSchedule() {
  const [schedRes, crops, centres] = await Promise.all([
    supabase.from('schedules').select('*').order('proc_date'),
    getCrops(),
    getCentres(),
  ]);
  if (schedRes.error) throw schedRes.error;
  const cropMap = Object.fromEntries(crops.map((c) => [c.id, c]));
  const centreMap = Object.fromEntries(centres.map((c) => [c.id, c]));
  return (schedRes.data || []).map((s) => shapeSchedule(s, cropMap, centreMap));
}

export async function getAnnouncements() {
  const { data, error } = await supabase.from('announcements').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []).map((a) => ({
    id: a.id,
    title: a.title,
    body: a.body,
    tag: a.tag,
    date: a.created_at.slice(0, 10),
  }));
}

/* ------------------------------------------------------------------ */
/* Farmers                                                            */
/* ------------------------------------------------------------------ */

export async function getFarmers() {
  const { data, error } = await supabase.from('farmers').select('*').order('created_at');
  if (error) throw error;
  return (data || []).map(shapeFarmer);
}

export async function registerFarmer(input) {
  const { data: existing } = await supabase
    .from('farmers')
    .select('id')
    .eq('mobile', input.mobile)
    .maybeSingle();
  if (existing) throw new Error('This mobile number is already registered');

  const { data: all } = await supabase.from('farmers').select('id');
  const nextNum = (all || []).length + 1;
  const id = `FARM${String(nextNum).padStart(4, '0')}`;

  const row = {
    id,
    name: input.name,
    mobile: input.mobile,
    village: input.village,
    district: input.district,
    state: input.state,
    preferred_language: input.preferredLanguage || 'English',
    land_holding: Number(input.landHolding || 0),
    password: input.password,
  };

  const { data, error } = await supabase.from('farmers').insert(row).select('*').single();
  if (error) throw error;
  return shapeFarmer(data);
}

export async function loginFarmer(mobile, password) {
  const { data, error } = await supabase
    .from('farmers')
    .select('*')
    .eq('mobile', mobile)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  if (data.password && data.password === password) return shapeFarmer(data);
  if (!data.password && password === 'demo123') return shapeFarmer(data);
  return null;
}

export async function getLoggedInFarmer() {
  const session = getSession();
  if (!session) return null;
  const { data, error } = await supabase
    .from('farmers')
    .select('*')
    .eq('id', session.id)
    .maybeSingle();
  if (error) throw error;
  return data ? shapeFarmer(data) : null;
}

/* ------------------------------------------------------------------ */
/* Applications                                                       */
/* ------------------------------------------------------------------ */

export async function getApplications() {
  const { data, error } = await supabase.from('applications').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []).map(shapeApplication);
}

export async function getApplicationById(query) {
  const q = String(query).trim().toUpperCase();
  let { data, error } = await supabase
    .from('applications')
    .select('*')
    .ilike('id', q)
    .maybeSingle();
  if (error) throw error;
  if (!data) {
    const res = await supabase
      .from('applications')
      .select('*')
      .ilike('token_no', q)
      .maybeSingle();
    if (res.error) throw res.error;
    data = res.data;
  }
  return data ? shapeApplication(data) : null;
}

export async function getApplicationsByFarmer(farmerId) {
  const { data, error } = await supabase
    .from('applications')
    .select('*')
    .eq('farmer_id', farmerId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []).map(shapeApplication);
}

export async function addApplication(app) {
  const row = {
    id: app.id,
    farmer_id: app.farmerId,
    crop_id: app.cropId,
    centre_id: app.centreId,
    schedule_id: app.scheduleId,
    farmer_name: app.farmerName,
    crop_name: app.crop,
    centre_name: app.centre,
    quantity: Number(app.quantity),
    unit: app.unit,
    token_no: app.tokenNo,
    status: app.status,
    submitted_on: app.submittedOn,
    appointment_date: app.appointmentDate,
    appointment_time: app.appointmentTime,
    payment_amount: app.paymentAmount ?? null,
  };
  const { data, error } = await supabase.from('applications').insert(row).select('*').single();
  if (error) throw error;
  return shapeApplication(data);
}

export async function advanceApplicationStatus(appId) {
  const { data: current, error: fetchErr } = await supabase
    .from('applications')
    .select('*')
    .eq('id', appId)
    .maybeSingle();
  if (fetchErr) throw fetchErr;
  if (!current) return null;

  const idx = STATUS_FLOW.indexOf(current.status);
  if (idx < 0 || idx >= STATUS_FLOW.length - 1) return shapeApplication(current);
  const next = STATUS_FLOW[idx + 1];

  const update = { status: next };
  if (next === 'Payment Processed' && !current.payment_amount) {
    const { data: crop } = await supabase
      .from('crops')
      .select('min_price')
      .eq('id', current.crop_id)
      .maybeSingle();
    update.payment_amount = Number(current.quantity) * (crop ? crop.min_price : 2040);
  }

  const { data, error } = await supabase
    .from('applications')
    .update(update)
    .eq('id', appId)
    .select('*')
    .single();
  if (error) throw error;
  return shapeApplication(data);
}

export { STATUS_FLOW };
