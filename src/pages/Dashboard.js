import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function Dashboard({ session }) {
  const [profile, setProfile] = useState(null)
  const [projects, setProjects] = useState([])
  const [tasks, setTasks] = useState([])
  const [activeProject, setActiveProject] = useState(null)
  const [showNewTask, setShowNewTask] = useState(false)
  const [showNewProject, setShowNewProject] = useState(false)
  const [newTask, setNewTask] = useState({ title: '', priority: 'normal', status: 'todo', due_date: '' })
  const [newProject, setNewProject] = useState({ name: '', description: '' })
  const [loading, setLoading] = useState(true)

  const user = session.user

  // Load profile
  const loadProfile = useCallback(async () => {
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
    setProfile(data)
  }, [user.id])

  // Load projects
  const loadProjects = useCallback(async () => {
    const { data } = await supabase.from('projects').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
    setProjects(data || [])
    if (data && data.length > 0 && !activeProject) setActiveProject(data[0].id)
    setLoading(false)
  }, [user.id, activeProject])

  // Load tasks for active project
  const loadTasks = useCallback(async () => {
    if (!activeProject) return
    const { data } = await supabase.from('tasks').select('*').eq('project_id', activeProject).order('created_at', { ascending: false })
    setTasks(data || [])
  }, [activeProject])

  useEffect(() => { loadProfile(); loadProjects() }, [loadProfile, loadProjects])
  useEffect(() => { loadTasks() }, [loadTasks])

  // Check trial status
  const isTrialExpired = profile && profile.plan === 'trial' && new Date(profile.trial_ends_at) < new Date()
  const trialDaysLeft = profile && profile.plan === 'trial'
    ? Math.max(0, Math.ceil((new Date(profile.trial_ends_at) - new Date()) / (1000 * 60 * 60 * 24)))
    : null

  // Create project
  async function createProject(e) {
    e.preventDefault()
    const { data } = await supabase.from('projects').insert({ ...newProject, user_id: user.id }).select().single()
    if (data) { setProjects(p => [data, ...p]); setActiveProject(data.id); setShowNewProject(false); setNewProject({ name: '', description: '' }) }
  }

  // Create task
  async function createTask(e) {
    e.preventDefault()
    if (!activeProject) return
    const { data } = await supabase.from('tasks').insert({ ...newTask, project_id: activeProject, user_id: user.id }).select().single()
    if (data) { setTasks(t => [data, ...t]); setShowNewTask(false); setNewTask({ title: '', priority: 'normal', status: 'todo', due_date: '' }) }
  }

  // Move task to next column
  async function moveTask(taskId, currentStatus) {
    const next = { todo: 'in_progress', in_progress: 'done', done: 'todo' }
    const newStatus = next[currentStatus]
    await supabase.from('tasks').update({ status: newStatus }).eq('id', taskId)
    setTasks(ts => ts.map(t => t.id === taskId ? { ...t, status: newStatus } : t))
  }

  // Delete task
  async function deleteTask(taskId) {
    await supabase.from('tasks').delete().eq('id', taskId)
    setTasks(ts => ts.filter(t => t.id !== taskId))
  }

  // Sign out
  async function signOut() {
    await supabase.auth.signOut()
  }

  const initials = (user.user_metadata?.full_name || user.email || 'U').substring(0, 2).toUpperCase()
  const todo = tasks.filter(t => t.status === 'todo')
  const inProg = tasks.filter(t => t.status === 'in_progress')
  const done = tasks.filter(t => t.status === 'done')
  const activeProj = projects.find(p => p.id === activeProject)

  if (loading) return (
    <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:'100vh'}}>
      <div className="spinner"></div>
    </div>
  )

  return (
    <div className="dash">
      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="sb-logo"><span></span>TaskFlow</div>

        <div className="sb-label">Menu</div>
        <button className="sb-item active">
          <svg className="sb-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="1.5" y="1.5" width="5" height="5" rx="1"/><rect x="1.5" y="9.5" width="5" height="5" rx="1"/><rect x="9.5" y="1.5" width="5" height="5" rx="1"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/></svg>
          Board
        </button>

        <div className="sb-label" style={{marginTop:'1rem'}}>Projects</div>
        {projects.map(p => (
          <button key={p.id} className={`sb-item${activeProject === p.id ? ' active' : ''}`} onClick={() => setActiveProject(p.id)}>
            <span style={{width:8,height:8,background:p.color||'var(--accent)',borderRadius:'50%',flexShrink:0}}></span>
            {p.name}
          </button>
        ))}
        <button className="sb-item" onClick={() => setShowNewProject(true)} style={{color:'var(--muted)'}}>
          <svg className="sb-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M8 3v10M3 8h10"/></svg>
          New project
        </button>

        <div className="sb-spacer"></div>

        {/* Trial / Plan info */}
        {profile && profile.plan === 'trial' && (
          <div className="sb-plan">
            <div className="sb-plan-name">Free Trial</div>
            <div className="sb-plan-desc">{trialDaysLeft} days left. Upgrade to keep all your data and unlock all features.</div>
            <Link to="/pricing" className="sb-plan-btn">Upgrade now →</Link>
          </div>
        )}

        <div className="sb-user">
          <div className="sb-avatar">{initials}</div>
          <div>
            <div className="sb-user-name">{user.user_metadata?.full_name || 'User'}</div>
            <div className="sb-user-email">{user.email}</div>
          </div>
          <button className="sb-logout" onClick={signOut}>Sign out</button>
        </div>
      </aside>

      {/* MAIN */}
      <main className="main">
        {/* Trial expiry banner */}
        {isTrialExpired && (
          <div className="trial-banner">
            ⚠️ Your free trial has ended. Upgrade to continue using TaskFlow.
            <Link to="/pricing">Choose a plan →</Link>
          </div>
        )}
        {profile && profile.plan === 'trial' && trialDaysLeft <= 3 && trialDaysLeft > 0 && (
          <div className="trial-banner">
            ⏰ {trialDaysLeft} day{trialDaysLeft !== 1 ? 's' : ''} left in your trial.
            <Link to="/pricing">Upgrade now →</Link>
          </div>
        )}

        {/* TOP BAR */}
        <div className="main-top">
          <div>
            <div className="main-title">{activeProj?.name || 'Select a project'}</div>
            <div className="main-sub">{tasks.length} tasks · {done.length} completed</div>
          </div>
          <div style={{display:'flex',gap:'8px'}}>
            <button className="btn-ghost" onClick={() => setShowNewProject(true)}>+ Project</button>
            <button className="btn-accent" onClick={() => setShowNewTask(true)} disabled={!activeProject}>
              + Add task
            </button>
          </div>
        </div>

        <div className="main-body">
          {/* STATS */}
          <div className="stats-row">
            <div className="stat-card"><div className="stat-card-label">Total tasks</div><div className="stat-card-val">{tasks.length}</div></div>
            <div className="stat-card"><div className="stat-card-label">In progress</div><div className="stat-card-val">{inProg.length}</div></div>
            <div className="stat-card"><div className="stat-card-label">Completed</div><div className="stat-card-val">{done.length}</div><div className="stat-card-sub">{tasks.length ? Math.round(done.length / tasks.length * 100) : 0}% done</div></div>
            <div className="stat-card"><div className="stat-card-label">To do</div><div className="stat-card-val" style={{color:todo.length>0?'var(--accent)':'var(--text)'}}>{todo.length}</div></div>
          </div>

          {/* KANBAN */}
          {!activeProject ? (
            <div className="empty">
              <div className="empty-icon">📋</div>
              <p>Create your first project to start tracking tasks.</p>
              <button className="btn-accent" onClick={() => setShowNewProject(true)}>Create project</button>
            </div>
          ) : (
            <div className="kanban">
              {/* TO DO */}
              <div className="col">
                <div className="col-head">
                  <div className="col-title"><span className="col-dot" style={{background:'var(--muted)'}}></span>To do<span className="col-count">{todo.length}</span></div>
                </div>
                {todo.map(task => <TaskCard key={task.id} task={task} onMove={moveTask} onDelete={deleteTask} />)}
                <button className="add-task-btn" onClick={() => setShowNewTask(true)}>+ Add task</button>
              </div>
              {/* IN PROGRESS */}
              <div className="col">
                <div className="col-head">
                  <div className="col-title"><span className="col-dot" style={{background:'var(--accent)'}}></span>In progress<span className="col-count">{inProg.length}</span></div>
                </div>
                {inProg.map(task => <TaskCard key={task.id} task={task} onMove={moveTask} onDelete={deleteTask} />)}
                <button className="add-task-btn" onClick={() => setShowNewTask(true)}>+ Add task</button>
              </div>
              {/* DONE */}
              <div className="col">
                <div className="col-head">
                  <div className="col-title"><span className="col-dot" style={{background:'var(--green)'}}></span>Done<span className="col-count">{done.length}</span></div>
                </div>
                {done.map(task => <TaskCard key={task.id} task={task} onMove={moveTask} onDelete={deleteTask} />)}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* NEW TASK MODAL */}
      {showNewTask && (
        <div className="modal-overlay" onClick={e => e.target.className === 'modal-overlay' && setShowNewTask(false)}>
          <div className="modal">
            <h2>Add new task</h2>
            <p>Add a task to {activeProj?.name}</p>
            <form onSubmit={createTask}>
              <div className="form-group"><label>Task title</label><input autoFocus value={newTask.title} onChange={e => setNewTask({...newTask, title: e.target.value})} placeholder="e.g. Design landing page" required /></div>
              <div className="form-group"><label>Priority</label>
                <select value={newTask.priority} onChange={e => setNewTask({...newTask, priority: e.target.value})}>
                  <option value="low">Low</option>
                  <option value="normal">Normal</option>
                  <option value="high">High priority</option>
                </select>
              </div>
              <div className="form-group"><label>Status</label>
                <select value={newTask.status} onChange={e => setNewTask({...newTask, status: e.target.value})}>
                  <option value="todo">To do</option>
                  <option value="in_progress">In progress</option>
                  <option value="done">Done</option>
                </select>
              </div>
              <div className="form-group"><label>Due date (optional)</label><input type="date" value={newTask.due_date} onChange={e => setNewTask({...newTask, due_date: e.target.value})} /></div>
              <div className="modal-foot">
                <button type="button" className="btn-ghost" onClick={() => setShowNewTask(false)}>Cancel</button>
                <button type="submit" className="btn-accent">Add task</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* NEW PROJECT MODAL */}
      {showNewProject && (
        <div className="modal-overlay" onClick={e => e.target.className === 'modal-overlay' && setShowNewProject(false)}>
          <div className="modal">
            <h2>New project</h2>
            <p>Create a project to group your tasks.</p>
            <form onSubmit={createProject}>
              <div className="form-group"><label>Project name</label><input autoFocus value={newProject.name} onChange={e => setNewProject({...newProject, name: e.target.value})} placeholder="e.g. Product launch" required /></div>
              <div className="form-group"><label>Description (optional)</label><input value={newProject.description} onChange={e => setNewProject({...newProject, description: e.target.value})} placeholder="What is this project about?" /></div>
              <div className="modal-foot">
                <button type="button" className="btn-ghost" onClick={() => setShowNewProject(false)}>Cancel</button>
                <button type="submit" className="btn-accent">Create project</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function TaskCard({ task, onMove, onDelete }) {
  const isLate = task.due_date && new Date(task.due_date) < new Date()
  return (
    <div className={`task-card${task.status === 'in_progress' ? ' in-prog' : ''}`}>
      <div className="task-title">{task.title}</div>
      {task.priority === 'high' && <div className="task-tags"><span className="task-tag tag-r">High priority</span></div>}
      {task.due_date && <div className={`task-due${isLate ? ' late' : ''}`}>{isLate ? '⚠️ Overdue' : `Due ${new Date(task.due_date).toLocaleDateString('en-GB', {day:'numeric',month:'short'})}`}</div>}
      <div className="task-foot" style={{marginTop:'0.65rem'}}>
        <button onClick={() => onMove(task.id, task.status)} style={{background:'none',border:'1px solid var(--border)',borderRadius:'100px',fontSize:'.68rem',padding:'3px 10px',cursor:'pointer',color:'var(--text2)',fontFamily:'var(--fb)'}}>
          {task.status === 'todo' ? 'Start →' : task.status === 'in_progress' ? 'Complete ✓' : 'Reopen ↩'}
        </button>
        <button onClick={() => onDelete(task.id)} style={{background:'none',border:'none',cursor:'pointer',color:'var(--muted)',fontSize:'.72rem',fontFamily:'var(--fb)'}}>✕</button>
      </div>
    </div>
  )
}
