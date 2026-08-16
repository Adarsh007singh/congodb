import 'dotenv/config';
import { closeDatabase, runQuery, verifyDatabase } from '../src/config/db.js';

async function debugGraph() {
  try {
    await verifyDatabase();

    console.log('\n=== AARAV SKILLS ===');

    const skills = await runQuery(`
      MATCH (p:Person {id: 'p1'})-[r:HAS_SKILL]->(s:Skill)
      RETURN p.name AS person,
             s.name AS skill,
             r.level AS level
      ORDER BY s.name
    `);

    for (const record of skills.records) {
      console.log({
        person: record.get('person'),
        skill: record.get('skill'),
        level: record.get('level')?.toNumber?.() ?? record.get('level')
      });
    }

    console.log('\n=== PLATFORM ENGINEER REQUIREMENTS ===');

    const requirements = await runQuery(`
      MATCH (r:Role {name: 'Platform Engineer'})-[rel:REQUIRES]->(s:Skill)
      RETURN r.name AS role,
             s.name AS skill,
             rel.importance AS importance
      ORDER BY s.name
    `);

    for (const record of requirements.records) {
      console.log({
        role: record.get('role'),
        skill: record.get('skill'),
        importance:
          record.get('importance')?.toNumber?.() ??
          record.get('importance')
      });
    }

    console.log('\n=== AARAV RELATED SKILLS ===');

    const related = await runQuery(`
      MATCH (p:Person {id: 'p1'})-[:HAS_SKILL]->(current:Skill)
      MATCH (current)-[:RELATED_TO]-(related:Skill)

      RETURN current.name AS currentSkill,
             related.name AS relatedSkill

      ORDER BY current.name, related.name
    `);

    for (const record of related.records) {
      console.log({
        currentSkill: record.get('currentSkill'),
        relatedSkill: record.get('relatedSkill')
      });
    }

    console.log('\n=== EXPECTED CAREER BRIDGES ===');

    const bridges = await runQuery(`
      MATCH (p:Person {id: 'p1'})-[:HAS_SKILL]->(current:Skill)
      MATCH (current)-[:RELATED_TO]-(bridge:Skill)
      MATCH (role:Role {name: 'Platform Engineer'})-[:REQUIRES]->(bridge)

      RETURN current.name AS fromSkill,
             bridge.name AS bridgeSkill,
             role.name AS role
    `);

    console.log('Bridge count:', bridges.records.length);

    for (const record of bridges.records) {
      console.log({
        fromSkill: record.get('fromSkill'),
        bridgeSkill: record.get('bridgeSkill'),
        role: record.get('role')
      });
    }
  } catch (error) {
    console.error('Debug failed:', error);
  } finally {
    await closeDatabase();
  }
}

debugGraph();