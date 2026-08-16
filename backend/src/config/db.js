import neo4j from 'neo4j-driver';

let driver;

export function getDriver() {
  if (!driver) {
    const { COGNODB_URI, COGNODB_USERNAME, COGNODB_PASSWORD } = process.env;

    if (!COGNODB_URI || !COGNODB_USERNAME || !COGNODB_PASSWORD) {
      throw new Error('CognoDB environment variables are missing');
    }

    driver = neo4j.driver(
      COGNODB_URI,
      neo4j.auth.basic(COGNODB_USERNAME, COGNODB_PASSWORD)
    );
  }

  return driver;
}

export async function verifyDatabase() {
  const db = getDriver();
  await db.verifyConnectivity();
}

export async function closeDatabase() {
  if (driver) {
    await driver.close();
    driver = undefined;
  }
}

export async function runQuery(query, params = {}) {
  const session = getDriver().session();

  try {
    return await session.run(query, params);
  } finally {
    await session.close();
  }
}
