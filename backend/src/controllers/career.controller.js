import {
  getCareerPaths,
  getPersonOverview,
  getRecommendations,
  getSkillGap,
  listPeople,
  listRoles
} from '../services/career.service.js';

function getRole(req) {
  const role = req.query.role?.trim();
  if (!role) {
    const error = new Error('Query parameter "role" is required');
    error.status = 400;
    throw error;
  }
  return role;
}

export async function people(req, res) {
  res.json({ data: await listPeople() });
}

export async function roles(req, res) {
  res.json({ data: await listRoles() });
}

export async function overview(req, res) {
  const profile = await getPersonOverview(req.params.personId);

  if (!profile) {
    return res.status(404).json({ message: 'Person not found' });
  }

  res.json({ data: profile });
}

export async function skillGap(req, res) {
  const data = await getSkillGap(req.params.personId, getRole(req));
  res.json({ data });
}

export async function paths(req, res) {
  const data = await getCareerPaths(req.params.personId, getRole(req));
  res.json({ data });
}

export async function recommendations(req, res) {
  const data = await getRecommendations(req.params.personId, getRole(req));
  res.json({ data });
}
