import { runQuery } from '../config/db.js';
import { toNative } from '../utils/neo4j.js';

function recordToObject(record) {
  return Object.fromEntries(
    record.keys.map((key) => [key, toNative(record.get(key))])
  );
}

export async function listPeople() {
  const result = await runQuery(`
    MATCH (p:Person)
    RETURN p.id AS id,
           p.name AS name,
           p.title AS title,
           p.city AS city
    ORDER BY p.name
  `);

  return result.records.map(recordToObject);
}

export async function listRoles() {
  const result = await runQuery(`
    MATCH (r:Role)
    RETURN r.name AS name,
           r.level AS level
    ORDER BY r.name
  `);

  return result.records.map(recordToObject);
}

export async function getPersonOverview(personId) {
  const result = await runQuery(
    `
      MATCH (p:Person {id: $personId})

      OPTIONAL MATCH (p)-[hs:HAS_SKILL]->(s:Skill)

      WITH p,
           collect(
             CASE
               WHEN s IS NULL THEN null
               ELSE {
                 name: s.name,
                 category: s.category,
                 level: hs.level
               }
             END
           ) AS rawSkills

      RETURN p.id AS id,
             p.name AS name,
             p.title AS title,
             p.city AS city,
             [skill IN rawSkills WHERE skill IS NOT NULL] AS skills
    `,
    { personId }
  );

  if (!result.records.length) {
    return null;
  }

  return recordToObject(result.records[0]);
}

export async function getSkillGap(personId, roleName) {
  const result = await runQuery(
    `
      MATCH (r:Role {name: $roleName})-[req:REQUIRES]->(required:Skill)

      OPTIONAL MATCH
        (p:Person {id: $personId})-[owned:HAS_SKILL]->(required)

      WITH required, req, owned
      WHERE owned IS NULL

      RETURN required.name AS skill,
             required.category AS category,
             req.importance AS importance

      ORDER BY req.importance DESC,
               required.name
    `,
    { personId, roleName }
  );

  return result.records.map(recordToObject);
}

export async function getCareerPaths(personId, roleName) {
  const result = await runQuery(
    `
      MATCH (p:Person {id: $personId})-[:HAS_SKILL]->(current:Skill)
      MATCH (current)-[:RELATED_TO]-(bridge:Skill)
      MATCH (role:Role {name: $roleName})-[:REQUIRES]->(bridge)

      RETURN current.name AS fromSkill,
             bridge.name AS targetSkill,
             role.name AS role,
             [current.name, bridge.name, role.name] AS path,
             3 AS totalHops

      ORDER BY current.name, bridge.name
      LIMIT 12
    `,
    { personId, roleName }
  );

  return result.records.map(recordToObject);
}

export async function getRecommendations(personId, roleName) {
  const result = await runQuery(
    `
      MATCH (p:Person {id: $personId})

      MATCH
        (role:Role {name: $roleName})-[req:REQUIRES]->(missing:Skill)

      WHERE NOT (p)-[:HAS_SKILL]->(missing)

      OPTIONAL MATCH
        (p)-[:HAS_SKILL]->(owned:Skill)-[rel:RELATED_TO]-(missing)

      WITH p,
           role,
           missing,
           req,
           count(DISTINCT owned) AS connectedOwnedSkills,
           coalesce(sum(rel.weight), 0.0) AS connectionStrength

      OPTIONAL MATCH
        (course:Course)-[:TEACHES]->(missing)

      WITH missing,
           req,
           connectedOwnedSkills,
           connectionStrength,
           collect(
             DISTINCT CASE
               WHEN course IS NULL THEN null
               ELSE {
                 id: course.id,
                 title: course.title,
                 provider: course.provider,
                 url: course.url
               }
             END
           ) AS rawCourses

      RETURN missing.name AS skill,
             missing.category AS category,
             req.importance AS importance,
             connectedOwnedSkills,
             connectionStrength,
             (req.importance * 10)
               + (connectedOwnedSkills * 4)
               + connectionStrength AS score,
             [course IN rawCourses WHERE course IS NOT NULL][0..2] AS courses

      ORDER BY score DESC,
               missing.name

      LIMIT 6
    `,
    { personId, roleName }
  );

  return result.records.map(recordToObject);
}