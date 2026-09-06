import { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:5000";

function App() {
  const [skills, setSkills] = useState([]);
  const [projects, setProjects] = useState([]);

  const [skillName, setSkillName] = useState("");
  const [skillLevel, setSkillLevel] = useState("");
  const [skillProgress, setSkillProgress] = useState("");

  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [projectTechnology, setProjectTechnology] = useState("");
  const [projectStatus, setProjectStatus] = useState("");

  const [editingSkill, setEditingSkill] = useState(null);
  const [editProgress, setEditProgress] = useState("");
  const [editLevel, setEditLevel] = useState("");

  // =========================
  // FETCH SKILLS
  // =========================

  const fetchSkills = async () => {
    try {
      const response = await fetch(`${API}/api/skills`);
      const data = await response.json();
      setSkills(data);
    } catch (error) {
      console.error("Error fetching skills:", error);
    }
  };

  // =========================
  // FETCH PROJECTS
  // =========================

  const fetchProjects = async () => {
    try {
      const response = await fetch(`${API}/api/projects`);
      const data = await response.json();
      setProjects(data);
    } catch (error) {
      console.error("Error fetching projects:", error);
    }
  };

  useEffect(() => {
    fetchSkills();
    fetchProjects();
  }, []);

  // =========================
  // ADD SKILL
  // =========================

  const addSkill = async (e) => {
    e.preventDefault();

    if (!skillName || !skillLevel || !skillProgress) {
      alert("Please fill all skill fields");
      return;
    }

    try {
      const response = await fetch(`${API}/api/skills`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: skillName,
          level: skillLevel,
          progress: Number(skillProgress),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to add skill");
      }

      setSkillName("");
      setSkillLevel("");
      setSkillProgress("");

      fetchSkills();
    } catch (error) {
      console.error("Error adding skill:", error);
    }
  };

  // =========================
  // DELETE SKILL
  // =========================

  const deleteSkill = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this skill?"
    );

    if (!confirmed) return;

    try {
      await fetch(`${API}/api/skills/${id}`, {
        method: "DELETE",
      });

      fetchSkills();
    } catch (error) {
      console.error("Error deleting skill:", error);
    }
  };

  // =========================
  // OPEN EDIT MODAL
  // =========================

  const openEditSkill = (skill) => {
    setEditingSkill(skill);
    setEditProgress(skill.progress);
    setEditLevel(skill.level);
  };

  // =========================
  // UPDATE SKILL
  // =========================

  const updateSkill = async () => {
    if (!editingSkill) return;

    try {
      const response = await fetch(
        `${API}/api/skills/${editingSkill._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            level: editLevel,
            progress: Number(editProgress),
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update skill");
      }

      setEditingSkill(null);

      fetchSkills();
    } catch (error) {
      console.error("Error updating skill:", error);
    }
  };

  // =========================
  // ADD PROJECT
  // =========================

  const addProject = async (e) => {
    e.preventDefault();

    if (
      !projectName ||
      !projectDescription ||
      !projectTechnology ||
      !projectStatus
    ) {
      alert("Please fill all project fields");
      return;
    }

    try {
      const response = await fetch(`${API}/api/projects`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: projectName,
          description: projectDescription,
          technology: projectTechnology,
          status: projectStatus,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to add project");
      }

      setProjectName("");
      setProjectDescription("");
      setProjectTechnology("");
      setProjectStatus("");

      fetchProjects();
    } catch (error) {
      console.error("Error adding project:", error);
    }
  };

  return (
    <div className="app">

      {/* ================= SIDEBAR ================= */}

      <aside className="sidebar">

        <div className="logo">
          <div className="logo-icon">C</div>
          <span>CareerTrack</span>
        </div>

        <nav>
          <a className="nav-item active">
            <span>⌂</span>
            Dashboard
          </a>

          <a className="nav-item">
            <span>⚡</span>
            Skills
          </a>

          <a className="nav-item">
            <span>▣</span>
            Projects
          </a>

          <a className="nav-item">
            <span>◉</span>
            Progress
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">V</div>

            <div>
              <strong>Venkatesh</strong>
              <small>Developer</small>
            </div>
          </div>
        </div>

      </aside>

      {/* ================= MAIN ================= */}

      <main className="main">

        {/* HEADER */}

        <header className="topbar">

          <div>
            <p className="eyebrow">YOUR CAREER DASHBOARD</p>
            <h1>Good to see you 👋</h1>
            <p className="subtitle">
              Track your skills, projects and progress in one place.
            </p>
          </div>

          <div className="header-date">
            <span>Career Progress</span>
            <strong>2026</strong>
          </div>

        </header>

        {/* ================= STATS ================= */}

        <section className="stats">

          <div className="stat-card">
            <div className="stat-icon purple">⚡</div>
            <div>
              <span>Total Skills</span>
              <strong>{skills.length}</strong>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon blue">▣</div>
            <div>
              <span>Total Projects</span>
              <strong>{projects.length}</strong>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">↗</div>
            <div>
              <span>Avg. Skill Progress</span>
              <strong>
                {skills.length
                  ? Math.round(
                      skills.reduce(
                        (sum, skill) => sum + skill.progress,
                        0
                      ) / skills.length
                    )
                  : 0}
                %
              </strong>
            </div>
          </div>

        </section>

        {/* ================= SKILLS ================= */}

        <section className="section">

          <div className="section-header">

            <div>
              <p className="eyebrow">LEARNING</p>
              <h2>My Skills</h2>
            </div>

            <span className="count-badge">
              {skills.length} skills
            </span>

          </div>

          <div className="content-grid">

            {/* ADD SKILL */}

            <div className="card add-card">

              <div className="card-title">
                <div>
                  <h3>Add a Skill</h3>
                  <p>Add something you're currently learning.</p>
                </div>

                <span className="plus">+</span>
              </div>

              <form onSubmit={addSkill}>

                <label>Skill name</label>

                <input
                  placeholder="e.g. Java, React, Python"
                  value={skillName}
                  onChange={(e) => setSkillName(e.target.value)}
                />

                <label>Level</label>

                <select
                  value={skillLevel}
                  onChange={(e) => setSkillLevel(e.target.value)}
                >
                  <option value="">Select level</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>

                <label>Progress</label>

                <div className="progress-input">

                  <input
                    type="number"
                    min="0"
                    max="100"
                    placeholder="50"
                    value={skillProgress}
                    onChange={(e) =>
                      setSkillProgress(e.target.value)
                    }
                  />

                  <span>%</span>

                </div>

                <button className="primary-btn" type="submit">
                  + Add Skill
                </button>

              </form>

            </div>

            {/* SKILL LIST */}

            <div className="skills-list">

              {skills.length === 0 ? (

                <div className="empty-state">
                  <div>⚡</div>
                  <h3>No skills yet</h3>
                  <p>
                    Add your first skill to start tracking your
                    progress.
                  </p>
                </div>

              ) : (

                skills.map((skill) => (

                  <div className="skill-card" key={skill._id}>

                    <div className="skill-top">

                      <div className="skill-info">

                        <div className="skill-icon">
                          {skill.name.charAt(0).toUpperCase()}
                        </div>

                        <div>
                          <h3>{skill.name}</h3>
                          <span>{skill.level}</span>
                        </div>

                      </div>

                      <strong className="percentage">
                        {skill.progress}%
                      </strong>

                    </div>

                    <div className="progress-bar">

                      <div
                        className="progress-fill"
                        style={{
                          width: `${skill.progress}%`,
                        }}
                      ></div>

                    </div>

                    <div className="skill-footer">

                      <span>
                        {skill.progress < 40
                          ? "Just getting started"
                          : skill.progress < 70
                          ? "Making good progress"
                          : skill.progress < 90
                          ? "Almost there"
                          : "Excellent progress"}
                      </span>

                      <div className="actions">

                        <button
                          className="edit-btn"
                          onClick={() => openEditSkill(skill)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-btn"
                          onClick={() =>
                            deleteSkill(skill._id)
                          }
                        >
                          Delete
                        </button>

                      </div>

                    </div>

                  </div>

                ))

              )}

            </div>

          </div>

        </section>

        {/* ================= PROJECTS ================= */}

        <section className="section projects-section">

          <div className="section-header">

            <div>
              <p className="eyebrow">BUILD</p>
              <h2>My Projects</h2>
            </div>

            <span className="count-badge">
              {projects.length} projects
            </span>

          </div>

          <div className="projects-layout">

            {/* ADD PROJECT */}

            <div className="card add-card">

              <div className="card-title">

                <div>
                  <h3>Add a Project</h3>
                  <p>Showcase what you're building.</p>
                </div>

                <span className="plus">+</span>

              </div>

              <form onSubmit={addProject}>

                <label>Project name</label>

                <input
                  placeholder="e.g. HireLens AI"
                  value={projectName}
                  onChange={(e) =>
                    setProjectName(e.target.value)
                  }
                />

                <label>Description</label>

                <textarea
                  placeholder="What does this project do?"
                  value={projectDescription}
                  onChange={(e) =>
                    setProjectDescription(e.target.value)
                  }
                />

                <label>Technology</label>

                <input
                  placeholder="React, Node.js, MongoDB"
                  value={projectTechnology}
                  onChange={(e) =>
                    setProjectTechnology(e.target.value)
                  }
                />

                <label>Status</label>

                <select
                  value={projectStatus}
                  onChange={(e) =>
                    setProjectStatus(e.target.value)
                  }
                >
                  <option value="">Select status</option>
                  <option value="Planning">Planning</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>

                <button className="primary-btn" type="submit">
                  + Add Project
                </button>

              </form>

            </div>

            {/* PROJECT LIST */}

            <div className="projects-list">

              {projects.length === 0 ? (

                <div className="empty-state">
                  <div>▣</div>
                  <h3>No projects yet</h3>
                  <p>
                    Add your first project to build your portfolio.
                  </p>
                </div>

              ) : (

                projects.map((project) => (

                  <div className="project-card" key={project._id}>

                    <div className="project-header">

                      <div className="project-icon">
                        ▣
                      </div>

                      <span
                        className={`status ${project.status
                          ?.toLowerCase()
                          .replace(" ", "-")}`}
                      >
                        {project.status}
                      </span>

                    </div>

                    <h3>{project.name}</h3>

                    <p className="project-description">
                      {project.description}
                    </p>

                    <div className="technology">
                      {project.technology}
                    </div>

                  </div>

                ))

              )}

            </div>

          </div>

        </section>

      </main>

      {/* ================= EDIT MODAL ================= */}

      {editingSkill && (

        <div
          className="modal-overlay"
          onClick={() => setEditingSkill(null)}
        >

          <div
            className="modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="modal-header">

              <div>
                <p className="eyebrow">EDIT SKILL</p>
                <h2>{editingSkill.name}</h2>
              </div>

              <button
                className="close-btn"
                onClick={() => setEditingSkill(null)}
              >
                ×
              </button>

            </div>

            <label>Level</label>

            <select
              value={editLevel}
              onChange={(e) =>
                setEditLevel(e.target.value)
              }
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">
                Intermediate
              </option>
              <option value="Advanced">Advanced</option>
            </select>

            <label>Progress</label>

            <div className="progress-input">

              <input
                type="number"
                min="0"
                max="100"
                value={editProgress}
                onChange={(e) =>
                  setEditProgress(e.target.value)
                }
              />

              <span>%</span>

            </div>

            <div className="modal-actions">

              <button
                className="secondary-btn"
                onClick={() => setEditingSkill(null)}
              >
                Cancel
              </button>

              <button
                className="primary-btn"
                onClick={updateSkill}
              >
                Save Changes
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}

export default App;