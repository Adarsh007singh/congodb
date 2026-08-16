// Multi-hop traversal example
MATCH (p:Person {id: $personId})-[:HAS_SKILL]->(current:Skill)
MATCH path=(current)-[:RELATED_TO*1..2]-(bridge:Skill)<-[:REQUIRES]-(role:Role {name: $roleName})
WHERE NOT (p)-[:HAS_SKILL]->(bridge)
RETURN current.name AS fromSkill,
       bridge.name AS targetSkill,
       [node IN nodes(path) | node.name] AS path,
       length(path) + 2 AS totalHops
ORDER BY totalHops
LIMIT 12;

// Graph-neighbourhood recommendation example
MATCH (p:Person {id: $personId})
MATCH (role:Role {name: $roleName})-[req:REQUIRES]->(missing:Skill)
WHERE NOT (p)-[:HAS_SKILL]->(missing)
OPTIONAL MATCH (p)-[:HAS_SKILL]->(owned:Skill)-[rel:RELATED_TO]-(missing)
RETURN missing.name AS skill,
       req.importance AS importance,
       count(DISTINCT owned) AS connectedOwnedSkills,
       coalesce(sum(rel.weight), 0.0) AS connectionStrength,
       (req.importance * 10) + (count(DISTINCT owned) * 4) + coalesce(sum(rel.weight), 0.0) AS score
ORDER BY score DESC;
