import { useEffect, useMemo, useState } from 'react'
import { BrowserRouter, NavLink, Navigate, Route, Routes } from 'react-router-dom'
import './App.css'

const api = {
  async listProjects() {
    const response = await fetch(`${import.meta.env.BASE_URL}projects.json`)
    if (!response.ok) throw new Error('Unable to load projects')
    return response.json()
  },
}

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand"><span>F</span><div><strong>Folio</strong><small>Client workspace</small></div></div>
      <nav aria-label="Main navigation">
        <p>Workspace</p>
        <NavLink to="/">⌂ Overview</NavLink>
        <NavLink to="/projects">▦ Projects</NavLink>
        <NavLink to="/clients">◎ Clients</NavLink>
        <p>Account</p>
        <NavLink to="/settings">⚙ Settings</NavLink>
      </nav>
      <div className="profile"><b>MN</b><div><strong>Muskan Noor</strong><small>Freelance designer</small></div></div>
    </aside>
  )
}

function Header({ query, setQuery, onNew }) {
  return (
    <header className="topbar">
      <div className="search">⌕<input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search projects or clients" /></div>
      <button type="button" className="new-button" onClick={onNew}>＋ New project</button>
    </header>
  )
}

function Metric({ label, value, note, accent }) {
  return <article className={`metric ${accent || ''}`}><small>{label}</small><strong>{value}</strong><span>{note}</span></article>
}

function ProjectModal({ open, onClose, onCreate }) {
  const empty = { name: '', client: '', budget: '', status: 'Planning', due: '' }
  const [form, setForm] = useState(empty)
  if (!open) return null

  const update = event => setForm({ ...form, [event.target.name]: event.target.value })
  const submit = event => {
    event.preventDefault()
    onCreate({ ...form, id: Date.now(), progress: 0, budget: Number(form.budget) })
    setForm(empty)
  }

  return (
    <div className="modal-backdrop" onMouseDown={event => event.target === event.currentTarget && onClose()}>
      <form className="modal" onSubmit={submit}>
        <div className="modal-title"><div><small>NEW RECORD</small><h2>Add project</h2></div><button type="button" onClick={onClose}>×</button></div>
        <label>Project name<input required name="name" value={form.name} onChange={update} placeholder="Website redesign" /></label>
        <label>Client<input required name="client" value={form.client} onChange={update} placeholder="Client name" /></label>
        <div className="form-row">
          <label>Budget (PKR)<input required name="budget" type="number" min="1" value={form.budget} onChange={update} /></label>
          <label>Due date<input required name="due" type="date" value={form.due} onChange={update} /></label>
        </div>
        <label>Status<select name="status" value={form.status} onChange={update}><option>Planning</option><option>In progress</option><option>Review</option><option>Completed</option></select></label>
        <div className="modal-actions"><button type="button" onClick={onClose}>Cancel</button><button className="primary" type="submit">Create project</button></div>
      </form>
    </div>
  )
}

function ProjectCard({ project, onStatus }) {
  const statusClass = project.status.toLowerCase().replaceAll(' ', '-')
  return (
    <article className="project-card">
      <div className="project-card-head"><span className="project-symbol">{project.name.slice(0, 1)}</span><button type="button" aria-label="Project options">•••</button></div>
      <h3>{project.name}</h3>
      <p>{project.client}</p>
      <div className="project-meta"><span>PKR {project.budget.toLocaleString()}</span><span>Due {project.due}</span></div>
      <div className="progress-label"><span>Progress</span><strong>{project.progress}%</strong></div>
      <div className="progress"><i style={{ width: `${project.progress}%` }} /></div>
      <select className={`status ${statusClass}`} value={project.status} onChange={event => onStatus(project.id, event.target.value)}>
        <option>Planning</option><option>In progress</option><option>Review</option><option>Completed</option>
      </select>
    </article>
  )
}

function Overview({ projects, setProjects, query, onNew }) {
  const [status, setStatus] = useState('All')
  const visible = useMemo(() => projects.filter(project =>
    (status === 'All' || project.status === status) &&
    `${project.name} ${project.client}`.toLowerCase().includes(query.toLowerCase())
  ), [projects, status, query])

  const changeStatus = (id, nextStatus) => setProjects(current => current.map(project =>
    project.id === id ? { ...project, status: nextStatus, progress: nextStatus === 'Completed' ? 100 : nextStatus === 'Review' ? 85 : nextStatus === 'In progress' ? 55 : 15 } : project
  ))
  const active = projects.filter(project => project.status !== 'Completed').length
  const budget = projects.reduce((sum, project) => sum + Number(project.budget || 0), 0)

  return (
    <main className="page">
      <section className="welcome">
        <div><p>FREELANCE WORKSPACE</p><h1>Good morning, Muskan.</h1><span>Keep your client projects moving forward.</span></div>
        <button type="button" onClick={onNew}>＋ Add project</button>
      </section>

      <section className="metrics">
        <Metric label="Active projects" value={active} note="Across your workspace" accent="blue" />
        <Metric label="Completed" value={projects.filter(project => project.status === 'Completed').length} note="This month" accent="green" />
        <Metric label="Project value" value={`PKR ${budget.toLocaleString()}`} note="Total budget" accent="orange" />
      </section>

      <section className="projects-section">
        <div className="section-title"><div><small>MY WORK</small><h2>Projects</h2></div><div className="filters">{['All', 'Planning', 'In progress', 'Review', 'Completed'].map(name => <button type="button" key={name} className={status === name ? 'active' : ''} onClick={() => setStatus(name)}>{name}</button>)}</div></div>
        {visible.length ? <div className="project-grid">{visible.map(project => <ProjectCard key={project.id} project={project} onStatus={changeStatus} />)}</div> : <div className="empty">No projects match this filter.</div>}
      </section>
    </main>
  )
}

function Placeholder({ title }) {
  return <main className="page placeholder"><p>WORKSPACE</p><h1>{title}</h1><section className="placeholder-card"><span>◎</span><h2>{title} module</h2><p>This reusable route is ready for additional API data and forms.</p></section></main>
}

export default function App() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    api.listProjects().then(setProjects).catch(reason => setError(reason.message)).finally(() => setLoading(false))
  }, [])

  const createProject = project => {
    setProjects(current => [project, ...current])
    setModalOpen(false)
  }

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <div className="app">
        <Sidebar />
        <div className="main">
          <Header query={query} setQuery={setQuery} onNew={() => setModalOpen(true)} />
          {loading ? <main className="page loading">Loading your workspace…</main> : error ? <main className="page error">{error}</main> :
            <Routes>
              <Route path="/" element={<Overview projects={projects} setProjects={setProjects} query={query} onNew={() => setModalOpen(true)} />} />
              <Route path="/projects" element={<Overview projects={projects} setProjects={setProjects} query={query} onNew={() => setModalOpen(true)} />} />
              <Route path="/clients" element={<Placeholder title="Clients" />} />
              <Route path="/settings" element={<Placeholder title="Settings" />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          }
        </div>
        <ProjectModal open={modalOpen} onClose={() => setModalOpen(false)} onCreate={createProject} />
      </div>
    </BrowserRouter>
  )
}
