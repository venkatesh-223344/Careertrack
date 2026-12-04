import { useCallback, useEffect, useMemo, useState } from "react";
import "./App.css";

const API = "http://localhost:5000";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: "⌂" },
  { id: "skills", label: "Skills", icon: "⚡" },
  { id: "projects", label: "Projects", icon: "▣" },
  { id: "progress", label: "Progress", icon: "◉" },
];

const SKILL_LEVELS = ["Beginner", "Intermediate", "Advanced"];
const PROJECT_STATUSES = ["Planning", "In Progress", "Completed"];

function getInitialTab() {
  const hash = window.location.hash.replace("#", "").toLowerCase();
  return NAV_ITEMS.some((item) => item.id === hash) ? hash : "dashboard";
}

function getProgressLabel(progress) {
  if (progress < 40) return "Just getting started";
  if (progress < 70) return "Making good progress";
  if (progress < 90) return "Almost there";
  return "Excellent progress";
}

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const detailMsg = Array.isArray(data?.details) && data.details.length
      ? `: ${data.details.map((d) => d.message).join(", ")}`
      : "";
    throw new Error((data?.error || `Request failed (${response.status})`) + detailMsg);
  }

  return data;
}

function App() {
  const [activeTab, setActiveTab] = useState(getInitialTab);

  const [skills, setSkills] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  // Add skill form state
  const [skillName, setSkillName] = useState("");
  const [skillLevel, setSkillLevel] = useState("");
  const [skillProgress, setSkillProgress] = useState("");

  // Add project form state
  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [projectTechnology, setProjectTechnology] = useState("");
  const [projectStatus, setProjectStatus] = useState("");

  // Filters
  const [skillSearch, setSkillSearch] = useState("");
  const [skillLevelFilter, setSkillLevelFilter] = useState("All");
  const [projectSearch, setProjectSearch] = useState("");
  const [projectStatusFilter, setProjectStatusFilter] = useState("All");

  // Edit skill modal state
  const [editingSkill, setEditingSkill] = useState(null);
  const [editSkillName, setEditSkillName] = useState("");
  const [editLevel, setEditLevel] = useState("");
  const [editProgress, setEditProgress] = useState("");

  // Edit project modal state
  const [editingProject, setEditingProject] = useState(null);
  const [editProjectName, setEditProjectName] = useState("");
  const [editProjectDescription, setEditProjectDescription] = useState("");
  const [editProjectTechnology, setEditProjectTechnology] = useState("");
  const [editProjectStatus, setEditProjectStatus] = useState("");

  const showToast = useCallback((type, message) => {
    setToast({ type, message });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const onHashChange = () => setActiveTab(getInitialTab());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const selectTab = (tabId) => {
    setActiveTab(tabId);
    if (window.location.hash !== `#${tabId}`) {
      window.history.replaceState(null, "", `#${tabId}`);
    }
  };

  const loadAllData = useCallback(async () => {
    try {
      const [skillsData, projectsData] = await Promise.all([
        apiRequest("/api/skills"),
        apiRequest("/api/projects"),
      ]);
      setSkills(Array.isArray(skillsData) ? skillsData : []);
      setProjects(Array.isArray(projectsData) ? projectsData : []);
    } catch (error) {
      showToast("error", error.message || "Could not connect to backend server");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;

    async function fetchInitialData() {
      try {
        const [skillsData, projectsData] = await Promise.all([
          apiRequest("/api/skills"),
          apiRequest("/api/projects"),
        ]);
        if (!active) return;
        setSkills(Array.isArray(skillsData) ? skillsData : []);
        setProjects(Array.isArray(projectsData) ? projectsData : []);
      } catch (error) {
        if (!active) return;
        showToast("error", error.message || "Could not connect to backend server");
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchInitialData();
    return () => {
      active = false;
    };
  }, [showToast]);

  // =========================
  // SKILL ACTIONS
  // =========================

  const addSkill = async (e) => {
    e.preventDefault();

    if (!skillName.trim() || !skillLevel || skillProgress === "") {
      showToast("error", "Please fill in skill name, level, and progress.");
      return;
    }

    setSaving(true);
    try {
      await apiRequest("/api/skills", {
        method: "POST",
        body: JSON.stringify({
          name: skillName.trim(),
          level: skillLevel,
          progress: Number(skillProgress),
        }),
      });

      setSkillName("");
      setSkillLevel("");
      setSkillProgress("");
      await loadAllData();
      showToast("success", "Skill added successfully.");
    } catch (error) {
      showToast("error", error.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteSkill = async (id) => {
    const confirmed = window.confirm("Are you sure you want to delete this skill?");
    if (!confirmed) return;

    try {
      await apiRequest(`/api/skills/${id}`, { method: "DELETE" });
      await loadAllData();
      showToast("success", "Skill deleted.");
    } catch (error) {
      showToast("error", error.message);
    }
  };

  const openEditSkill = (skill) => {
    setEditingSkill(skill);
    setEditSkillName(skill.name);
    setEditProgress(String(skill.progress));
    setEditLevel(skill.level);
  };

  const updateSkill = async (e) => {
    if (e) e.preventDefault();
    if (!editingSkill) return;

    setSaving(true);
    try {
      await apiRequest(`/api/skills/${editingSkill._id}`, {
        method: "PUT",
        body: JSON.stringify({
          name: editSkillName.trim(),
          level: editLevel,
          progress: Number(editProgress),
        }),
      });

      setEditingSkill(null);
      await loadAllData();
      showToast("success", "Skill updated.");
    } catch (error) {
      showToast("error", error.message);
    } finally {
      setSaving(false);
    }
  };

  const adjustSkillProgress = async (skill, delta) => {
    const nextProgress = Math.max(0, Math.min(100, Number(skill.progress) + delta));
    if (nextProgress === skill.progress) return;

    try {
      await apiRequest(`/api/skills/${skill._id}`, {
        method: "PUT",
        body: JSON.stringify({
          level: skill.level,
          progress: nextProgress,
        }),
      });
      await loadAllData();
      showToast("success", `${skill.name} progress updated to ${nextProgress}%.`);
    } catch (error) {
      showToast("error", error.message);
    }
  };

  // =========================
  // PROJECT ACTIONS
  // =========================

  const addProject = async (e) => {
    e.preventDefault();

    if (
      !projectName.trim() ||
      !projectDescription.trim() ||
      !projectTechnology.trim() ||
      !projectStatus
    ) {
      showToast("error", "Please fill in all project fields.");
      return;
    }

    setSaving(true);
    try {
      await apiRequest("/api/projects", {
        method: "POST",
        body: JSON.stringify({
          name: projectName.trim(),
          description: projectDescription.trim(),
          technology: projectTechnology.trim(),
          status: projectStatus,
        }),
      });

      setProjectName("");
      setProjectDescription("");
      setProjectTechnology("");
      setProjectStatus("");
      await loadAllData();
      showToast("success", "Project added successfully.");
    } catch (error) {
      showToast("error", error.message);
    } finally {
      setSaving(false);
    }
  };

  const openEditProject = (project) => {
    setEditingProject(project);
    setEditProjectName(project.name);
    setEditProjectDescription(project.description);
    setEditProjectTechnology(project.technology);
    setEditProjectStatus(project.status);
  };

  const updateProject = async (e) => {
    if (e) e.preventDefault();
    if (!editingProject) return;

    setSaving(true);
    try {
      await apiRequest(`/api/projects/${editingProject._id}`, {
        method: "PUT",
        body: JSON.stringify({
          name: editProjectName.trim(),
          description: editProjectDescription.trim(),
          technology: editProjectTechnology.trim(),
          status: editProjectStatus,
        }),
      });

      setEditingProject(null);
      await loadAllData();
      showToast("success", "Project updated.");
    } catch (error) {
      showToast("error", error.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteProject = async (id) => {
    const confirmed = window.confirm("Are you sure you want to delete this project?");
    if (!confirmed) return;

    try {
      await apiRequest(`/api/projects/${id}`, { method: "DELETE" });
      await loadAllData();
      showToast("success", "Project deleted.");
    } catch (error) {
      showToast("error", error.message);
    }
  };

  // =========================
  // DERIVED METRICS & FILTERS
  // =========================

  const avgSkillProgress = useMemo(() => {
    if (!skills.length) return 0;
    const sum = skills.reduce((acc, s) => acc + (Number(s.progress) || 0), 0);
    return Math.round(sum / skills.length);
  }, [skills]);

  const completedProjectsCount = useMemo(
    () => projects.filter((p) => p.status === "Completed").length,
    [projects]
  );

  const projectCompletionRate = useMemo(() => {
    if (!projects.length) return 0;
    return Math.round((completedProjectsCount / projects.length) * 100);
  }, [projects.length, completedProjectsCount]);

  const skillsByLevel = useMemo(() => {
    return SKILL_LEVELS.map((level) => {
      const count = skills.filter((s) => s.level === level).length;
      const pct = skills.length ? Math.round((count / skills.length) * 100) : 0;
      return { level, count, pct };
    });
  }, [skills]);

  const projectsByStatus = useMemo(() => {
    return PROJECT_STATUSES.map((status) => {
      const count = projects.filter((p) => p.status === status).length;
      const pct = projects.length ? Math.round((count / projects.length) * 100) : 0;
      return { status, count, pct };
    });
  }, [projects]);

  const filteredSkills = useMemo(() => {
    const query = skillSearch.trim().toLowerCase();
    return skills.filter((skill) => {
      if (skillLevelFilter !== "All" && skill.level !== skillLevelFilter) {
        return false;
      }
      if (query && !skill.name.toLowerCase().includes(query)) {
        return false;
      }
      return true;
    });
  }, [skills, skillLevelFilter, skillSearch]);

  const filteredProjects = useMemo(() => {
    const query = projectSearch.trim().toLowerCase();
    return projects.filter((project) => {
      if (projectStatusFilter !== "All" && project.status !== projectStatusFilter) {
        return false;
      }
      if (query) {
        const text = `${project.name} ${project.description} ${project.technology}`.toLowerCase();
        if (!text.includes(query)) return false;
      }
      return true;
    });
  }, [projects, projectStatusFilter, projectSearch]);

  const headerMeta = {
    dashboard: {
      eyebrow: "YOUR CAREER DASHBOARD",
      title: "Good to see you 👋",
      subtitle: "Track your skills, projects and progress in one place.",
    },
    skills: {
      eyebrow: "LEARNING & MASTERY",
      title: "My Skills ⚡",
      subtitle: "Manage what you are learning, filter by level, and track mastery.",
    },
    projects: {
      eyebrow: "PORTFOLIO BUILDER",
      title: "My Projects ▣",
      subtitle: "Showcase, update, and organize the projects you are building.",
    },
    progress: {
      eyebrow: "ANALYTICS & MILESTONES",
      title: "Career Progress ◉",
      subtitle: "Monitor skill growth, project completion, and level distribution.",
    },
  }[activeTab];

  // =========================
  // SHARED SECTION RENDERERS
  // =========================

  const renderSkillsSection = (showFilters) => (
    <section className="section">
      <div className="section-header">
        <div>
          <p className="eyebrow">LEARNING</p>
          <h2>My Skills</h2>
        </div>

        <span className="count-badge">
          {filteredSkills.length === skills.length
            ? `${skills.length} skills`
            : `${filteredSkills.length} of ${skills.length} skills`}
        </span>
      </div>

      {showFilters && (
        <div className="filter-bar">
          <input
            type="search"
            placeholder="Search skills by name..."
            value={skillSearch}
            onChange={(e) => setSkillSearch(e.target.value)}
          />
          <select
            value={skillLevelFilter}
            onChange={(e) => setSkillLevelFilter(e.target.value)}
          >
            <option value="All">All Levels</option>
            {SKILL_LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="content-grid">
        <div className="card add-card">
          <div className="card-title">
            <div>
              <h3>Add a Skill</h3>
              <p>Add something you&apos;re currently learning.</p>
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
              {SKILL_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>

            <label>Progress</label>
            <div className="progress-input">
              <input
                type="number"
                min="0"
                max="100"
                placeholder="50"
                value={skillProgress}
                onChange={(e) => setSkillProgress(e.target.value)}
              />
              <span>%</span>
            </div>

            <button className="primary-btn" type="submit" disabled={saving}>
              {saving ? "Saving..." : "+ Add Skill"}
            </button>
          </form>
        </div>

        <div className="skills-list">
          {loading ? (
            <div className="empty-state">
              <div>⏳</div>
              <h3>Loading skills...</h3>
              <p>Fetching your latest skills from the server.</p>
            </div>
          ) : filteredSkills.length === 0 ? (
            <div className="empty-state">
              <div>⚡</div>
              <h3>{skills.length === 0 ? "No skills yet" : "No matching skills"}</h3>
              <p>
                {skills.length === 0
                  ? "Add your first skill to start tracking your progress."
                  : "Try adjusting your search or level filter."}
              </p>
            </div>
          ) : (
            filteredSkills.map((skill) => (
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
                  <strong className="percentage">{skill.progress}%</strong>
                </div>

                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${skill.progress}%` }}
                  />
                </div>

                <div className="skill-footer">
                  <span>{getProgressLabel(skill.progress)}</span>
                  <div className="actions">
                    <button
                      type="button"
                      className="edit-btn"
                      onClick={() => openEditSkill(skill)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="delete-btn"
                      onClick={() => deleteSkill(skill._id)}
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
  );

  const renderProjectsSection = (showFilters) => (
    <section className="section projects-section">
      <div className="section-header">
        <div>
          <p className="eyebrow">BUILD</p>
          <h2>My Projects</h2>
        </div>

        <span className="count-badge">
          {filteredProjects.length === projects.length
            ? `${projects.length} projects`
            : `${filteredProjects.length} of ${projects.length} projects`}
        </span>
      </div>

      {showFilters && (
        <div className="filter-bar">
          <input
            type="search"
            placeholder="Search projects by name, description, or tech..."
            value={projectSearch}
            onChange={(e) => setProjectSearch(e.target.value)}
          />
          <select
            value={projectStatusFilter}
            onChange={(e) => setProjectStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            {PROJECT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="projects-layout">
        <div className="card add-card">
          <div className="card-title">
            <div>
              <h3>Add a Project</h3>
              <p>Showcase what you&apos;re building.</p>
            </div>
            <span className="plus">+</span>
          </div>

          <form onSubmit={addProject}>
            <label>Project name</label>
            <input
              placeholder="e.g. HireLens AI"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
            />

            <label>Description</label>
            <textarea
              placeholder="What does this project do?"
              value={projectDescription}
              onChange={(e) => setProjectDescription(e.target.value)}
            />

            <label>Technology</label>
            <input
              placeholder="React, Node.js, MongoDB"
              value={projectTechnology}
              onChange={(e) => setProjectTechnology(e.target.value)}
            />

            <label>Status</label>
            <select
              value={projectStatus}
              onChange={(e) => setProjectStatus(e.target.value)}
            >
              <option value="">Select status</option>
              {PROJECT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            <button className="primary-btn" type="submit" disabled={saving}>
              {saving ? "Saving..." : "+ Add Project"}
            </button>
          </form>
        </div>

        <div className="projects-list">
          {loading ? (
            <div className="empty-state">
              <div>⏳</div>
              <h3>Loading projects...</h3>
              <p>Fetching your portfolio projects from the server.</p>
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="empty-state">
              <div>▣</div>
              <h3>{projects.length === 0 ? "No projects yet" : "No matching projects"}</h3>
              <p>
                {projects.length === 0
                  ? "Add your first project to build your portfolio."
                  : "Try adjusting your search or status filter."}
              </p>
            </div>
          ) : (
            filteredProjects.map((project) => (
              <div className="project-card" key={project._id}>
                <div className="project-header">
                  <div className="project-icon">▣</div>
                  <span
                    className={`status ${project.status
                      ?.toLowerCase()
                      .replace(" ", "-")}`}
                  >
                    {project.status}
                  </span>
                </div>

                <h3>{project.name}</h3>
                <p className="project-description">{project.description}</p>

                <div className="project-footer">
                  <div className="technology">{project.technology}</div>
                  <div className="actions">
                    <button
                      type="button"
                      className="edit-btn"
                      onClick={() => openEditProject(project)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="delete-btn"
                      onClick={() => deleteProject(project._id)}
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
  );

  const renderProgressSection = () => (
    <div className="progress-view">
      <section className="stats">
        <div className="stat-card">
          <div className="stat-icon purple">⚡</div>
          <div>
            <span>Avg. Skill Mastery</span>
            <strong>{avgSkillProgress}%</strong>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon blue">▣</div>
          <div>
            <span>Completed Projects</span>
            <strong>
              {completedProjectsCount} / {projects.length}
            </strong>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">✓</div>
          <div>
            <span>Project Completion</span>
            <strong>{projectCompletionRate}%</strong>
          </div>
        </div>
      </section>

      <div className="progress-grid">
        <div className="card">
          <div className="card-title">
            <div>
              <h3>Skills by Level</h3>
              <p>Distribution across Beginner, Intermediate, and Advanced.</p>
            </div>
          </div>

          <div className="breakdown-list">
            {skillsByLevel.map(({ level, count, pct }) => (
              <div className="breakdown-item" key={level}>
                <div className="breakdown-row">
                  <span>{level}</span>
                  <strong>
                    {count} ({pct}%)
                  </strong>
                </div>
                <div className="progress-bar compact">
                  <div className="progress-fill" style={{ width: `${pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-title">
            <div>
              <h3>Projects by Status</h3>
              <p>Current pipeline across Planning, In Progress, and Completed.</p>
            </div>
          </div>

          <div className="breakdown-list">
            {projectsByStatus.map(({ status, count, pct }) => (
              <div className="breakdown-item" key={status}>
                <div className="breakdown-row">
                  <span>{status}</span>
                  <strong>
                    {count} ({pct}%)
                  </strong>
                </div>
                <div className="progress-bar compact">
                  <div
                    className={`progress-fill status-fill ${status
                      .toLowerCase()
                      .replace(" ", "-")}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <section className="section">
        <div className="section-header">
          <div>
            <p className="eyebrow">QUICK CHECK-IN</p>
            <h2>Skill Progress Tracker</h2>
          </div>
          <span className="count-badge">{skills.length} skills</span>
        </div>

        {skills.length === 0 ? (
          <div className="empty-state">
            <div>◉</div>
            <h3>No skills to track yet</h3>
            <p>Add skills in the Skills tab to update your progress here.</p>
          </div>
        ) : (
          <div className="skills-list">
            {skills.map((skill) => (
              <div className="skill-card" key={skill._id}>
                <div className="skill-top">
                  <div className="skill-info">
                    <div className="skill-icon">
                      {skill.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3>{skill.name}</h3>
                      <span>
                        {skill.level} • {getProgressLabel(skill.progress)}
                      </span>
                    </div>
                  </div>
                  <strong className="percentage">{skill.progress}%</strong>
                </div>

                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${skill.progress}%` }}
                  />
                </div>

                <div className="skill-footer">
                  <span>Quick update</span>
                  <div className="actions">
                    <button
                      type="button"
                      className="step-btn"
                      onClick={() => adjustSkillProgress(skill, -10)}
                      disabled={skill.progress <= 0}
                    >
                      -10%
                    </button>
                    <button
                      type="button"
                      className="step-btn"
                      onClick={() => adjustSkillProgress(skill, 10)}
                      disabled={skill.progress >= 100}
                    >
                      +10%
                    </button>
                    <button
                      type="button"
                      className="edit-btn"
                      onClick={() => openEditSkill(skill)}
                    >
                      Edit
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );

  return (
    <div className="app">
      {/* ================= SIDEBAR ================= */}
      <aside className="sidebar">
        <div className="logo">
          <div className="logo-icon">C</div>
          <span>CareerTrack</span>
        </div>

        <nav aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-item${activeTab === item.id ? " active" : ""}`}
              onClick={() => selectTab(item.id)}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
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
        {/* Mobile navigation */}
        <div className="mobile-nav" role="tablist" aria-label="Mobile navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-item${activeTab === item.id ? " active" : ""}`}
              onClick={() => selectTab(item.id)}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </div>

        {toast && (
          <div className={`toast ${toast.type}`} role="status">
            <span>{toast.message}</span>
            <button
              type="button"
              className="toast-close"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
            >
              ×
            </button>
          </div>
        )}

        {/* HEADER */}
        <header className="topbar">
          <div>
            <p className="eyebrow">{headerMeta.eyebrow}</p>
            <h1>{headerMeta.title}</h1>
            <p className="subtitle">{headerMeta.subtitle}</p>
          </div>

          <div className="header-date">
            <span>Career Progress</span>
            <strong>2026</strong>
          </div>
        </header>

        {activeTab === "dashboard" && (
          <>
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
                  <strong>{avgSkillProgress}%</strong>
                </div>
              </div>
            </section>

            {renderSkillsSection(false)}
            {renderProjectsSection(false)}
          </>
        )}

        {activeTab === "skills" && renderSkillsSection(true)}
        {activeTab === "projects" && renderProjectsSection(true)}
        {activeTab === "progress" && renderProgressSection()}
      </main>

      {/* ================= EDIT SKILL MODAL ================= */}
      {editingSkill && (
        <div className="modal-overlay" onClick={() => setEditingSkill(null)}>
          <form
            className="modal"
            onClick={(e) => e.stopPropagation()}
            onSubmit={updateSkill}
          >
            <div className="modal-header">
              <div>
                <p className="eyebrow">EDIT SKILL</p>
                <h2>{editingSkill.name}</h2>
              </div>
              <button
                type="button"
                className="close-btn"
                onClick={() => setEditingSkill(null)}
              >
                ×
              </button>
            </div>

            <label>Skill name</label>
            <input
              value={editSkillName}
              onChange={(e) => setEditSkillName(e.target.value)}
            />

            <label>Level</label>
            <select
              value={editLevel}
              onChange={(e) => setEditLevel(e.target.value)}
            >
              {SKILL_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>

            <label>Progress</label>
            <div className="progress-input">
              <input
                type="number"
                min="0"
                max="100"
                value={editProgress}
                onChange={(e) => setEditProgress(e.target.value)}
              />
              <span>%</span>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setEditingSkill(null)}
              >
                Cancel
              </button>
              <button type="submit" className="primary-btn" disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ================= EDIT PROJECT MODAL ================= */}
      {editingProject && (
        <div className="modal-overlay" onClick={() => setEditingProject(null)}>
          <form
            className="modal"
            onClick={(e) => e.stopPropagation()}
            onSubmit={updateProject}
          >
            <div className="modal-header">
              <div>
                <p className="eyebrow">EDIT PROJECT</p>
                <h2>{editingProject.name}</h2>
              </div>
              <button
                type="button"
                className="close-btn"
                onClick={() => setEditingProject(null)}
              >
                ×
              </button>
            </div>

            <label>Project name</label>
            <input
              value={editProjectName}
              onChange={(e) => setEditProjectName(e.target.value)}
            />

            <label>Description</label>
            <textarea
              value={editProjectDescription}
              onChange={(e) => setEditProjectDescription(e.target.value)}
            />

            <label>Technology</label>
            <input
              value={editProjectTechnology}
              onChange={(e) => setEditProjectTechnology(e.target.value)}
            />

            <label>Status</label>
            <select
              value={editProjectStatus}
              onChange={(e) => setEditProjectStatus(e.target.value)}
            >
              {PROJECT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            <div className="modal-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setEditingProject(null)}
              >
                Cancel
              </button>
              <button type="submit" className="primary-btn" disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default App;
