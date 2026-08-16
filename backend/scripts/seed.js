import 'dotenv/config';
import { closeDatabase, runQuery, verifyDatabase } from '../src/config/db.js';

const people = [
  { id: 'p1', name: 'Aarav Mehta', title: 'Node.js Backend Developer', city: 'Bengaluru' },
  { id: 'p2', name: 'Nisha Rao', title: 'Frontend Engineer', city: 'Pune' },
  { id: 'p3', name: 'Kabir Shah', title: 'Data Analyst', city: 'Mumbai' }
];

const skills = [
  ['JavaScript', 'Language'], ['Node.js', 'Backend'], ['REST APIs', 'Backend'],
  ['SQL', 'Database'], ['Docker', 'DevOps'], ['Java', 'Language'],
  ['Spring Boot', 'Backend'], ['Microservices', 'Architecture'], ['Kafka', 'Messaging'],
  ['AWS', 'Cloud'], ['React', 'Frontend'], ['TypeScript', 'Language'],
  ['CSS', 'Frontend'], ['Python', 'Language'], ['Data Modeling', 'Database'],
  ['Cypher', 'Database'], ['Graph Databases', 'Database'], ['System Design', 'Architecture']
].map(([name, category]) => ({ name, category }));

const roles = [
  { name: 'Backend Engineer', level: 'Mid' },
  { name: 'Java Backend Engineer', level: 'Mid' },
  { name: 'Platform Engineer', level: 'Mid' },
  { name: 'Graph Application Engineer', level: 'Mid' }
];

const courses = [
  { id: 'c1', title: 'Spring Boot in Practice', provider: 'CodeLab', url: 'https://example.com/spring-boot' },
  { id: 'c2', title: 'Kafka Fundamentals', provider: 'DataFlow Academy', url: 'https://example.com/kafka' },
  { id: 'c3', title: 'AWS for Backend Engineers', provider: 'CloudCraft', url: 'https://example.com/aws' },
  { id: 'c4', title: 'Practical System Design', provider: 'BuildScale', url: 'https://example.com/system-design' },
  { id: 'c5', title: 'Graph Databases with Cypher', provider: 'GraphSchool', url: 'https://example.com/cypher' }
];

const personSkills = [
  ['p1', 'JavaScript', 5], ['p1', 'Node.js', 5], ['p1', 'REST APIs', 5], ['p1', 'SQL', 4], ['p1', 'Docker', 3],
  ['p2', 'JavaScript', 4], ['p2', 'React', 5], ['p2', 'TypeScript', 4], ['p2', 'CSS', 5], ['p2', 'REST APIs', 3],
  ['p3', 'Python', 4], ['p3', 'SQL', 5], ['p3', 'Data Modeling', 4], ['p3', 'Graph Databases', 2]
];

const roleSkills = [
  ['Backend Engineer', 'REST APIs', 5], ['Backend Engineer', 'SQL', 4], ['Backend Engineer', 'Docker', 3], ['Backend Engineer', 'System Design', 5], ['Backend Engineer', 'AWS', 3],
  ['Java Backend Engineer', 'Java', 5], ['Java Backend Engineer', 'Spring Boot', 5], ['Java Backend Engineer', 'REST APIs', 4], ['Java Backend Engineer', 'SQL', 4], ['Java Backend Engineer', 'Microservices', 4], ['Java Backend Engineer', 'Kafka', 3],
  ['Platform Engineer', 'Docker', 5], ['Platform Engineer', 'AWS', 5], ['Platform Engineer', 'System Design', 5], ['Platform Engineer', 'Microservices', 4], ['Platform Engineer', 'Kafka', 3],
  ['Graph Application Engineer', 'Cypher', 5], ['Graph Application Engineer', 'Graph Databases', 5], ['Graph Application Engineer', 'Data Modeling', 4], ['Graph Application Engineer', 'JavaScript', 3], ['Graph Application Engineer', 'REST APIs', 3]
];

const relatedSkills = [
  ['JavaScript', 'Node.js', 5], ['Node.js', 'REST APIs', 5], ['REST APIs', 'Spring Boot', 4],
  ['Java', 'Spring Boot', 5], ['Spring Boot', 'Microservices', 5], ['Microservices', 'Kafka', 4],
  ['Docker', 'AWS', 4], ['AWS', 'System Design', 3], ['REST APIs', 'System Design', 4],
  ['SQL', 'Data Modeling', 5], ['Data Modeling', 'Graph Databases', 4], ['Graph Databases', 'Cypher', 5],
  ['TypeScript', 'JavaScript', 5], ['React', 'TypeScript', 4], ['Python', 'Data Modeling', 3]
];

const courseSkills = [
  ['c1', 'Spring Boot'], ['c1', 'Java'], ['c2', 'Kafka'], ['c2', 'Microservices'],
  ['c3', 'AWS'], ['c4', 'System Design'], ['c5', 'Graph Databases'], ['c5', 'Cypher']
];

async function seed() {
  await verifyDatabase();

  await runQuery('CREATE CONSTRAINT person_id IF NOT EXISTS FOR (p:Person) REQUIRE p.id IS UNIQUE');
  await runQuery('CREATE CONSTRAINT skill_name IF NOT EXISTS FOR (s:Skill) REQUIRE s.name IS UNIQUE');
  await runQuery('CREATE CONSTRAINT role_name IF NOT EXISTS FOR (r:Role) REQUIRE r.name IS UNIQUE');
  await runQuery('CREATE CONSTRAINT course_id IF NOT EXISTS FOR (c:Course) REQUIRE c.id IS UNIQUE');

  await runQuery(`
    MATCH (n)
    WHERE n:Person OR n:Skill OR n:Role OR n:Course
    DETACH DELETE n
  `);

  await runQuery(
    `UNWIND $rows AS row CREATE (:Person {id: row.id, name: row.name, title: row.title, city: row.city})`,
    { rows: people }
  );
  await runQuery(
    `UNWIND $rows AS row CREATE (:Skill {name: row.name, category: row.category})`,
    { rows: skills }
  );
  await runQuery(
    `UNWIND $rows AS row CREATE (:Role {name: row.name, level: row.level})`,
    { rows: roles }
  );
  await runQuery(
    `UNWIND $rows AS row CREATE (:Course {id: row.id, title: row.title, provider: row.provider, url: row.url})`,
    { rows: courses }
  );

  await runQuery(
    `
      UNWIND $rows AS row
      MATCH (p:Person {id: row[0]}), (s:Skill {name: row[1]})
      CREATE (p)-[:HAS_SKILL {level: row[2]}]->(s)
    `,
    { rows: personSkills }
  );

  await runQuery(
    `
      UNWIND $rows AS row
      MATCH (r:Role {name: row[0]}), (s:Skill {name: row[1]})
      CREATE (r)-[:REQUIRES {importance: row[2]}]->(s)
    `,
    { rows: roleSkills }
  );

  await runQuery(
    `
      UNWIND $rows AS row
      MATCH (a:Skill {name: row[0]}), (b:Skill {name: row[1]})
      CREATE (a)-[:RELATED_TO {weight: row[2]}]->(b)
    `,
    { rows: relatedSkills }
  );

  await runQuery(
    `
      UNWIND $rows AS row
      MATCH (c:Course {id: row[0]}), (s:Skill {name: row[1]})
      CREATE (c)-[:TEACHES]->(s)
    `,
    { rows: courseSkills }
  );

  await runQuery(`
    MATCH (p:Person {id: 'p1'}), (r:Role {name: 'Java Backend Engineer'})
    CREATE (p)-[:INTERESTED_IN]->(r)
  `);

  console.log('Seed complete: demo graph created successfully.');
}

seed()
  .catch((error) => {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  })
  .finally(closeDatabase);
