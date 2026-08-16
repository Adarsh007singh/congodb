import { useEffect, useMemo, useState } from 'react';
import './styles.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function App() {
  const [people, setPeople] = useState([]);
  const [roles, setRoles] = useState([]);
  const [selectedPerson, setSelectedPerson] = useState('');
  const [selectedRole, setSelectedRole] = useState('');

  const [overview, setOverview] = useState(null);
  const [gap, setGap] = useState([]);
  const [paths, setPaths] = useState([]);
  const [recommendations, setRecommendations] = useState([]);

  const [loading, setLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(false);
  const [error, setError] = useState('');
  const [databaseConnected, setDatabaseConnected] = useState(false);

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (selectedPerson && selectedRole) {
      loadCareerData();
    }
  }, [selectedPerson, selectedRole]);

  async function request(endpoint) {
    const response = await fetch(`${API_URL}${endpoint}`);

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.message || 'Something went wrong');
    }

    return response.json();
  }

  async function loadInitialData() {
    try {
      setLoading(true);
      setError('');

      const [healthResponse, peopleResponse, rolesResponse] =
        await Promise.all([
          request('/health'),
          request('/people'),
          request('/roles')
        ]);

      setDatabaseConnected(healthResponse.database === 'connected');

      const peopleData = peopleResponse.data || [];
      const rolesData = rolesResponse.data || [];

      setPeople(peopleData);
      setRoles(rolesData);

      if (peopleData.length) {
        setSelectedPerson(peopleData[0].id);
      }

      if (rolesData.length) {
        setSelectedRole(rolesData[0].name);
      }
    } catch (err) {
      setError(err.message);
      setDatabaseConnected(false);
    } finally {
      setLoading(false);
    }
  }

  async function loadCareerData() {
    try {
      setDataLoading(true);
      setError('');

      const encodedRole = encodeURIComponent(selectedRole);

      const [
        overviewResponse,
        gapResponse,
        pathsResponse,
        recommendationsResponse
      ] = await Promise.all([
        request(`/overview/${selectedPerson}`),
        request(`/gap/${selectedPerson}?role=${encodedRole}`),
        request(`/paths/${selectedPerson}?role=${encodedRole}`),
        request(`/recommendations/${selectedPerson}?role=${encodedRole}`)
      ]);

      setOverview(overviewResponse.data);
      setGap(gapResponse.data || []);
      setPaths(pathsResponse.data || []);
      setRecommendations(recommendationsResponse.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setDataLoading(false);
    }
  }

  const selectedPersonData = useMemo(
    () => people.find((person) => person.id === selectedPerson),
    [people, selectedPerson]
  );

  const currentSkillsCount = overview?.skills?.length || 0;
  const missingSkillsCount = gap.length;

  const readiness = useMemo(() => {
    const total = currentSkillsCount + missingSkillsCount;

    if (!total) {
      return 0;
    }

    return Math.round((currentSkillsCount / total) * 100);
  }, [currentSkillsCount, missingSkillsCount]);

  if (loading) {
    return (
      <main className="state-screen">
        <div className="loader" />
        <p>Loading PathWeave...</p>
      </main>
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <div className="brand">
            <div className="brand-icon">⌘</div>

            <div>
              <h2>PathWeave</h2>
              <p>Career Skill Graph Explorer</p>
            </div>
          </div>

          <nav className="sidebar-nav">
            <button className="nav-item active">⌂ Dashboard</button>
            <button className="nav-item">◎ Profile</button>
            <button className="nav-item">⌘ Skills</button>
            <button className="nav-item">⌁ Paths</button>
            <button className="nav-item">✦ Recommendations</button>
            <button className="nav-item">▣ Roles</button>
            <button className="nav-item">▤ Courses</button>
            <button className="nav-item">ⓘ About</button>
          </nav>
        </div>

        <div className="database-card">
          <p className="database-title">CognoDB Status</p>

          <div className="status-line">
            <span
              className={`status-dot ${
                databaseConnected ? 'connected' : 'disconnected'
              }`}
            />

            <span>
              {databaseConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>

          <p className="database-copy">
            {databaseConnected
              ? 'Graph database is ready'
              : 'Unable to reach CognoDB'}
          </p>

          <button
            className="secondary-button"
            onClick={loadInitialData}
          >
            ↻ Refresh health
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div />

          <div className="graph-badge">
            ◉ CognoDB Graph
          </div>
        </header>

        <section className="dashboard-content">
          {error && (
            <div className="error-banner">
              <div>
                <strong>Unable to load graph data</strong>
                <p>{error}</p>
              </div>

              <button onClick={loadCareerData}>
                Retry
              </button>
            </div>
          )}

          <section className="hero-section">
            <div className="hero-copy">
              <p className="eyebrow">
                CAREER PATH INTELLIGENCE
              </p>

              <h1>
                Find the shortest skill
                <br />
                bridge to your{' '}
                <span>next role.</span>
              </h1>

              <p className="hero-description">
                PathWeave explores connections between people,
                skills, roles and courses instead of treating
                your career as a flat checklist.
              </p>

              <div className="hero-glow" />
            </div>

            <div className="selector-card">
              <label>
                Select Profile
                <select
                  value={selectedPerson}
                  onChange={(event) =>
                    setSelectedPerson(event.target.value)
                  }
                >
                  {people.map((person) => (
                    <option
                      key={person.id}
                      value={person.id}
                    >
                      {person.name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Target Role
                <select
                  value={selectedRole}
                  onChange={(event) =>
                    setSelectedRole(event.target.value)
                  }
                >
                  {roles.map((role) => (
                    <option
                      key={role.name}
                      value={role.name}
                    >
                      {role.name}
                    </option>
                  ))}
                </select>
              </label>

              <button
                className="primary-button"
                onClick={loadCareerData}
              >
                Explore Path →
              </button>
            </div>
          </section>

          <section className="stats-grid">
            <article className="profile-card">
              <div className="avatar">
                {selectedPersonData?.name
                  ?.split(' ')
                  .map((word) => word[0])
                  .join('')
                  .slice(0, 2)}
              </div>

              <div>
                <h3>{selectedPersonData?.name}</h3>
                <p>{selectedPersonData?.title}</p>
                <span>⌖ {selectedPersonData?.city}</span>
              </div>
            </article>

            <article className="metric-card">
              <p>Current Skills</p>
              <strong>{currentSkillsCount}</strong>
              <span>Connected to this profile</span>
            </article>

            <article className="metric-card">
              <p>Missing Skills</p>
              <strong>{missingSkillsCount}</strong>
              <span>For {selectedRole}</span>
            </article>

            <article className="metric-card readiness-card">
              <div>
                <p>Readiness</p>
                <strong>{readiness}%</strong>
                <span>Simple profile coverage</span>
              </div>

              <div
                className="readiness-ring"
                style={{
                  '--progress': `${readiness * 3.6}deg`
                }}
              />
            </article>
          </section>

          <section className="content-grid">
            <article className="panel">
              <div className="panel-heading">
                <div>
                  <h2>✦ Best Next Skills</h2>
                  <p>
                    Ranked by role importance + graph proximity
                  </p>
                </div>
              </div>

              {dataLoading ? (
                <PanelLoading />
              ) : recommendations.length ? (
                <div className="recommendation-list">
                  {recommendations.map((item, index) => (
                    <div
                      className="recommendation-item"
                      key={item.skill}
                    >
                      <div className="rank">
                        {index + 1}
                      </div>

                      <div className="recommendation-main">
                        <div className="skill-title-row">
                          <strong>{item.skill}</strong>

                          <span className="pill">
                            {item.category}
                          </span>
                        </div>

                        <p>
                          {item.connectedOwnedSkills || 0}{' '}
                          current skill
                          {(item.connectedOwnedSkills || 0) === 1
                            ? ''
                            : 's'}{' '}
                          connect directly to this skill.
                        </p>

                        {item.courses?.[0] && (
                          <small>
                            ▣ {item.courses[0].title}
                          </small>
                        )}
                      </div>

                      <div className="score">
                        <strong>
                          {Math.round(item.score || 0)}
                        </strong>
                        <span>score</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="No recommendations found"
                  text="Try another profile or target role."
                />
              )}
            </article>

            <article className="panel">
              <div className="panel-heading">
                <div>
                  <h2>⌘ Multi-hop Paths</h2>
                  <p>
                    Existing skill → related skill → target role
                  </p>
                </div>
              </div>

              {dataLoading ? (
                <PanelLoading />
              ) : paths.length ? (
                <div className="path-list">
                  {paths.map((item, index) => (
                    <div
                      className="path-card"
                      key={`${item.fromSkill}-${item.targetSkill}-${index}`}
                    >
                      <div className="path-row">
                        {item.path?.map((step, stepIndex) => (
                          <div
                            className="path-step-group"
                            key={`${step}-${stepIndex}`}
                          >
                            <div className="path-step">
                              <span className="path-node">
                                {stepIndex ===
                                item.path.length - 1
                                  ? '◎'
                                  : '◉'}
                              </span>

                              <strong>{step}</strong>
                            </div>

                            {stepIndex <
                              item.path.length - 1 && (
                              <span className="path-arrow">
                                →
                              </span>
                            )}
                          </div>
                        ))}
                      </div>

                      <div className="path-footer">
                        <span>
                          Total hops: {item.totalHops}
                        </span>

                        <span className="strong-path">
                          Strong Path
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="No bridge found"
                  text="Try another profile or role. The seed graph may not contain a connected path yet."
                />
              )}
            </article>
          </section>
        </section>
      </main>
    </div>
  );
}

function PanelLoading() {
  return (
    <div className="panel-loading">
      <div className="loader" />
      <span>Exploring graph...</span>
    </div>
  );
}

function EmptyState({ title, text }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">⌁</div>
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}

export default App;