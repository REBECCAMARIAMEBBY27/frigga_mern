const Application = require('../models/Application');
const HttpError = require('../middleware/HttpError');

// Only these fields may be set by the client (history and timestamps may not).
const EDITABLE = ['company', 'role', 'status', 'deadline', 'link', 'notes'];

function pickEditable(body) {
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'Request body must be a JSON object');
  }
  return Object.fromEntries(EDITABLE.filter((key) => key in body).map((key) => [key, body[key]]));
}

// Stops user input such as "(" from being treated as a regular expression.
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function findOr404(id) {
  const application = await Application.findById(id);
  if (!application) throw new HttpError(404, 'Application not found');
  return application;
}

// GET /api/applications?status=Interview&search=frigga
async function list(req, res) {
  const { status, search } = req.query;
  const filter = {};

  if (status) {
    if (!Application.STATUSES.includes(status)) throw new HttpError(400, 'Unknown status');
    filter.status = status;
  }
  if (typeof search === 'string' && search.trim()) {
    const pattern = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ company: pattern }, { role: pattern }];
  }

  res.json(await Application.find(filter).sort({ createdAt: -1 }));
}

// GET /api/applications/stats
async function stats(req, res) {
  const grouped = await Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
  const byStatus = Object.fromEntries(Application.STATUSES.map((s) => [s, 0]));
  grouped.forEach(({ _id, count }) => (byStatus[_id] = count));

  // Deadlines from the start of today (UTC) to 7 days ahead, ignoring closed ones.
  const start = new Date();
  start.setUTCHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 8);

  const upcoming = await Application.find({
    deadline: { $gte: start, $lt: end },
    status: { $nin: ['Offer', 'Rejected'] },
  }).sort({ deadline: 1 });

  const total = Object.values(byStatus).reduce((sum, n) => sum + n, 0);
  res.json({ total, byStatus, upcoming });
}

async function getOne(req, res) {
  res.json(await findOr404(req.params.id));
}

async function create(req, res) {
  const application = await Application.create(pickEditable(req.body));
  res.status(201).json(application);
}

async function update(req, res) {
  const application = await findOr404(req.params.id);
  application.set(pickEditable(req.body));
  await application.save(); // save() runs validation and the history hook
  res.json(application);
}

async function remove(req, res) {
  const application = await findOr404(req.params.id);
  await application.deleteOne();
  res.status(204).end();
}

module.exports = { list, stats, getOne, create, update, remove };
