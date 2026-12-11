import { useEffect, useMemo, useState } from 'react'
import { LayoutDashboard, Sun, CalendarRange, ListTodo, CheckCircle2, Tags, Settings, Search, Plus, Moon, Menu, X, ChevronLeft, ChevronRight, Pencil, Trash2, Clock3, Target, Check, CalendarCheck, Sparkles, SlidersHorizontal, ArrowUpDown, CircleDashed, CalendarDays } from 'lucide-react'

const STORAGE_KEY = 'dailyflow-v2'
const DEFAULT_CATEGORIES = ['Work', 'Study', 'Personal', 'Projects', 'Other']
const todayKey = () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-') }
const dateLabel = (key, options = { weekday:'long', month:'long', day:'numeric' }) => new Date(key + 'T12:00:00').toLocaleDateString(undefined, options)
const shiftDate = (key, amount) => { const d = new Date(key+'T12:00:00'); d.setDate(d.getDate()+amount); return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-') }
const priorityRank = { High:0, Medium:1, Low:2 }
function readSaved() {
  try { const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || localStorage.getItem('dailyflow-v1') || '{}'); return { tasks:Array.isArray(saved.tasks)?saved.tasks:[], categories:Array.isArray(saved.categories)?saved.categories:DEFAULT_CATEGORIES, theme:saved.theme==='light'?'light':'dark', settings:{name:'', ...(saved.settings||{})} } }
  catch { return { tasks:[], categories:DEFAULT_CATEGORIES, theme:'dark', settings:{name:''} } }
}
export default function App() {
  const [saved,setSaved] = useState(readSaved)
  const { tasks, categories, theme, settings } = saved
  const update = patch => setSaved(current => ({...current,...patch}))
  const [page,setPage] = useState('Dashboard')
  const [day,setDay] = useState(todayKey())
  const [query,setQuery] = useState('')
  const [status,setStatus] = useState('All')
  const [priority,setPriority] = useState('All')
  const [sort,setSort] = useState('date')
  const [modal,setModal] = useState(false)
  const [editing,setEditing] = useState(null)
  const [mobile,setMobile] = useState(false)
  const [toast,setToast] = useState('')
  useEffect(()=>{ localStorage.setItem(STORAGE_KEY,JSON.stringify(saved)) },[saved])
  useEffect(()=>{ if(!toast)return; const id=setTimeout(()=>setToast(''),2600); return ()=>clearTimeout(id) },[toast])
  const today = todayKey()
  const todays = tasks.filter(t=>t.date===today)
  const done = todays.filter(t=>t.completed).length
  const progress = todays.length ? Math.round(done/todays.length*100) : 0
  const visible = useMemo(()=>{
    let list = [...tasks]
    if(page==='Dashboard') list=list.filter(t=>t.date===today)
    if(page==='My Day') list=list.filter(t=>t.date===day)
    if(page==='Upcoming') list=list.filter(t=>t.date>today)
    if(page==='Completed') list=list.filter(t=>t.completed)
    if(query.trim()) { const q=query.trim().toLowerCase(); list=list.filter(t=>(t.title+' '+(t.description||'')+' '+t.category).toLowerCase().includes(q)) }
    if(status==='Active') list=list.filter(t=>!t.completed)
    if(status==='Completed') list=list.filter(t=>t.completed)
    if(priority!=='All') list=list.filter(t=>t.priority===priority)
    list.sort((a,b)=>sort==='priority' ? priorityRank[a.priority]-priorityRank[b.priority] || a.date.localeCompare(b.date) : sort==='created' ? (b.createdAt||'').localeCompare(a.createdAt||'') : a.date.localeCompare(b.date) || (a.time||'99:99').localeCompare(b.time||'99:99') || priorityRank[a.priority]-priorityRank[b.priority])
    return list
  },[tasks,page,day,today,query,status,priority,sort])
  const openNew=()=>{setEditing(null);setModal(true)}
  const saveTask=data=>{
    if(editing) update({tasks:tasks.map(t=>t.id===editing.id?{...t,...data,updatedAt:new Date().toISOString()}:t)})
    else update({tasks:[{...data,id:crypto.randomUUID(),completed:false,createdAt:new Date().toISOString()},...tasks]})
    setModal(false);setToast(editing?'Task updated':'Task created')
  }
  const toggleTask=id=>update({tasks:tasks.map(t=>t.id===id?{...t,completed:!t.completed}:t)})
  const deleteTask=task=>{if(window.confirm('Delete “'+task.title+'”? This cannot be undone.')){update({tasks:tasks.filter(t=>t.id!==task.id)});setToast('Task deleted')}}
  const editTask=task=>{setEditing(task);setModal(true)}
  const nav=[['Dashboard',LayoutDashboard],['My Day',Sun],['Upcoming',CalendarRange],['All Tasks',ListTodo],['Completed',CheckCircle2]]
  const changePage=name=>{setPage(name);setMobile(false)}
  return <div className={'app '+theme}>
    <aside className={'sidebar '+(mobile?'open':'')}>
      <div className="brand-row"><div className="brand-mark"><Target size={19}/></div><div><b>dailyflow<span>.</span></b><small>MAKE TODAY COUNT</small></div><button className="icon-button mobile-only" onClick={()=>setMobile(false)} aria-label="Close menu"><X size={18}/></button></div>
      <div className="nav-label">WORKSPACE</div><nav>{nav.map(([name,Icon])=><button key={name} className={'nav-item '+(page===name?'active':'')} onClick={()=>changePage(name)}><Icon size={17}/><span>{name}</span>{name==='My Day'&&todays.filter(t=>!t.completed).length>0&&<small>{todays.filter(t=>!t.completed).length}</small>}</button>)}</nav>
      <div className="nav-label nav-spaced">PERSONALIZE</div>
      <button className={'nav-item '+(page==='Categories'?'active':'')} onClick={()=>changePage('Categories')}><Tags size={17}/>Categories</button>
      <button className={'nav-item '+(page==='Settings'?'active':'')} onClick={()=>changePage('Settings')}><Settings size={17}/>Settings</button>
      <div className="sidebar-bottom"><div className="focus-card"><div><Sparkles size={15}/> <b>Daily focus</b></div><p>Small steps every day lead to meaningful progress.</p><div className="track"><div className="fill" style={{width:progress+'%'}}/></div><small>{done} of {todays.length} complete <strong>{progress}%</strong></small></div>
        <button className="theme-toggle" onClick={()=>update({theme:theme==='dark'?'light':'dark'})}>{theme==='dark'?<Moon size={16}/>:<Sun size={16}/>} <span>Appearance</span><b>{theme==='dark'?'Dark':'Light'}</b></button>
        <div className="workspace-user"><div className="avatar">{(settings.name||'D').charAt(0).toUpperCase()}</div><div><b>{settings.name||'My workspace'}</b><small>Personal planner</small></div></div>
      </div>
    </aside>
    {mobile&&<button className="mobile-scrim" onClick={()=>setMobile(false)} aria-label="Close navigation"/>}
    <main className="main">
      <header className="topbar"><div className="heading-wrap"><button className="icon-button mobile-only" onClick={()=>setMobile(true)} aria-label="Open menu"><Menu size={19}/></button><div><span className="date-kicker">{dateLabel(today)}</span><h1>{page==='Dashboard'?'Your overview':page}</h1></div></div>
        <div className="top-actions"><label className="search-box"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search tasks..." aria-label="Search tasks"/></label><button className="icon-button desktop-theme" onClick={()=>update({theme:theme==='dark'?'light':'dark'})} aria-label="Toggle theme">{theme==='dark'?<Sun size={18}/>:<Moon size={18}/>}</button><button className="button button-primary" onClick={openNew}><Plus size={17}/><span>New task</span></button></div>
      </header>
      {page==='Dashboard'&&<Dashboard tasks={todays} visibleTasks={visible} done={done} progress={progress} name={settings.name} onAdd={openNew} onToggle={toggleTask} onEdit={editTask} onDelete={deleteTask}/>}
      {page==='My Day'&&<div className="page-stack"><div className="date-navigator"><button className="icon-button" onClick={()=>setDay(shiftDate(day,-1))} aria-label="Previous day"><ChevronLeft size={18}/></button><div><b>{dateLabel(day)}</b><small>{day===today?'Today':day<today?'Past day':'Planned day'}</small></div><button className="icon-button" onClick={()=>setDay(shiftDate(day,1))} aria-label="Next day"><ChevronRight size={18}/></button><button className="text-button" onClick={()=>setDay(today)}>Jump to today</button><button className="button button-primary" onClick={openNew}><Plus size={16}/> Add to day</button></div><DaySummary tasks={visible}/><TaskSection tasks={visible} page={page} onAdd={openNew} onToggle={toggleTask} onEdit={editTask} onDelete={deleteTask}/></div>}
      {['Upcoming','All Tasks','Completed'].includes(page)&&<TaskSection tasks={visible} page={page} onAdd={openNew} onToggle={toggleTask} onEdit={editTask} onDelete={deleteTask} filters={{status,setStatus,priority,setPriority,sort,setSort}}/>}
      {page==='Categories'&&<CategoriesPage categories={categories} tasks={tasks} onChange={next=>update({categories:next})} onMoveTasks={nextTasks=>update({tasks:nextTasks})} notify={setToast}/>}
      {page==='Settings'&&<SettingsPage settings={settings} theme={theme} onSettings={next=>update({settings:{...settings,...next}})} onTheme={next=>update({theme:next})} onClear={()=>{if(window.confirm('Delete every task? This cannot be undone.')){update({tasks:[]});setToast('All tasks cleared')}}}/>}
      <footer className="app-footer"><span>DailyFlow · Your day, in flow.</span><span>Your tasks stay on this device.</span></footer>
    </main>
    {modal&&<TaskModal task={editing} categories={categories} initialDate={page==='My Day'?day:today} onClose={()=>setModal(false)} onSave={saveTask}/>}
    {toast&&<div className="toast" role="status"><CheckCircle2 size={17}/>{toast}</div>}
  </div>
}
function Dashboard({tasks,visibleTasks,done,progress,name,onAdd,onToggle,onEdit,onDelete}) {
  const greeting=new Date().getHours()<12?'Good morning':new Date().getHours()<18?'Good afternoon':'Good evening'
  return <div className="page-stack"><section className="welcome-card"><div><span className="eyebrow">A FRESH START, EVERY DAY</span><h2>{greeting}{name?', '+name:''}.</h2><p>Make space for meaningful progress, one task at a time.</p><button className="button button-primary" onClick={onAdd}><Plus size={16}/> Plan a task</button></div><div className="progress-ring" style={{'--progress':(progress*3.6)+'deg'}}><div><strong>{progress}%</strong><span>complete</span></div></div></section>
    <section className="stats-grid"><Stat icon={ListTodo} label="Total today" value={tasks.length}/><Stat icon={CheckCircle2} label="Completed" value={done}/><Stat icon={CircleDashed} label="Pending" value={tasks.length-done}/><Stat icon={Target} label="Daily progress" value={progress+'%'}/></section>
    <TaskSection tasks={visibleTasks} page="Today’s tasks" onAdd={onAdd} onToggle={onToggle} onEdit={onEdit} onDelete={onDelete}/></div>
}
function Stat({icon:Icon,label,value}){return <article className="stat-card"><div className="stat-label">{label}<span><Icon size={17}/></span></div><strong>{value}</strong><small>Based on your tasks today</small></article>}
function DaySummary({tasks}){const total=tasks.length,done=tasks.filter(t=>t.completed).length,pct=total?Math.round(done/total*100):0;return <div className="day-summary"><div><span className="eyebrow">DAILY PROGRESS</span><b>{done} of {total} completed</b></div><div className="day-progress"><div className="track"><div className="fill" style={{width:pct+'%'}}/></div><strong>{pct}%</strong></div></div>}
function TaskSection({tasks,page,onAdd,onToggle,onEdit,onDelete,filters}) {
  return <section className="section-block"><div className="section-heading"><div><span className="eyebrow">YOUR PLAN</span><h2>{page==='Dashboard'?'Today’s tasks':page==='My Day'?'Tasks for this day':page==='Upcoming'?'Coming up':page==='Completed'?'Completed tasks':'All tasks'}</h2><p>{tasks.length} {tasks.length===1?'task':'tasks'} in this view</p></div><button className="button button-primary" onClick={onAdd}><Plus size={16}/> Add task</button></div>
    {filters&&<div className="filter-bar"><div><SlidersHorizontal size={15}/><span>Filter & sort</span></div><select className="filter-select" value={filters.status} onChange={e=>filters.setStatus(e.target.value)} aria-label="Filter by status"><option>All</option><option>Active</option><option>Completed</option></select><select className="filter-select" value={filters.priority} onChange={e=>filters.setPriority(e.target.value)} aria-label="Filter by priority"><option>All</option><option>High</option><option>Medium</option><option>Low</option></select><select className="filter-select" value={filters.sort} onChange={e=>filters.setSort(e.target.value)} aria-label="Sort tasks"><option value="date">Sort: Date</option><option value="priority">Sort: Priority</option><option value="created">Sort: Recently added</option></select></div>}
    <TaskList tasks={tasks} onToggle={onToggle} onEdit={onEdit} onDelete={onDelete} onAdd={onAdd}/>
  </section>
}
function TaskList({tasks,onToggle,onEdit,onDelete,onAdd}) {
  if(!tasks.length)return <div className="empty-state"><div className="empty-icon"><CalendarCheck size={25}/></div><h3>Nothing on your list</h3><p>No tasks found here. Add a task or try another date or filter.</p><button className="button button-primary" onClick={onAdd}><Plus size={16}/> Create a task</button></div>
  return <div className="task-list">{tasks.map(task=><article className={'task-row '+(task.completed?'completed':'')} key={task.id}><button className={'task-check '+(task.completed?'checked':'')} onClick={()=>onToggle(task.id)} aria-label={task.completed?'Mark pending':'Mark complete'}>{task.completed&&<Check size={13}/>}</button><div className="task-body"><b>{task.title}</b>{task.description&&<p>{task.description}</p>}<div className="task-meta"><span className="category-chip">{task.category}</span><span className={'priority-chip '+task.priority.toLowerCase()}>{task.priority}</span><span><CalendarDays size={13}/>{task.date}</span>{task.time&&<span><Clock3 size={13}/>{task.time}</span>}</div></div><div className="task-tools"><button className="icon-button" onClick={()=>onEdit(task)} aria-label={'Edit '+task.title}><Pencil size={15}/></button><button className="icon-button danger-hover" onClick={()=>onDelete(task)} aria-label={'Delete '+task.title}><Trash2 size={15}/></button></div></article>)}</div>
}
function TaskModal({task,categories,initialDate,onClose,onSave}) {
  const [form,setForm]=useState({title:'',description:'',date:initialDate,time:'',priority:'Medium',category:categories[0]||'Other',...(task||{})})
  const [error,setError]=useState('')
  useEffect(()=>{const handler=e=>{if(e.key==='Escape')onClose()};window.addEventListener('keydown',handler);return()=>window.removeEventListener('keydown',handler)},[onClose])
  const change=e=>setForm(current=>({...current,[e.target.name]:e.target.value}))
  const submit=e=>{e.preventDefault();if(!form.title.trim()){setError('Please enter a task title.');return}if(!form.date){setError('Please choose a due date.');return}onSave({title:form.title.trim(),description:form.description.trim(),date:form.date,time:form.time,priority:form.priority,category:form.category})}
  return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><form className="task-modal" onSubmit={submit}><div className="modal-heading"><div><span className="eyebrow">{task?'REFINE YOUR PLAN':'MAKE IT HAPPEN'}</span><h2>{task?'Edit task':'Create a task'}</h2></div><button type="button" className="icon-button" onClick={onClose} aria-label="Close"><X size={18}/></button></div>
    <label className="form-label">Task title *</label><input className="field" name="title" value={form.title} onChange={change} maxLength={100} placeholder="What needs to get done?" autoFocus/>
    <label className="form-label">Description</label><textarea className="field textarea" name="description" rows="3" value={form.description} onChange={change} maxLength={500} placeholder="Add context (optional)"/>
    <div className="form-grid"><div><label className="form-label">Due date</label><input className="field" type="date" name="date" value={form.date} onChange={change}/></div><div><label className="form-label">Start time <small>optional</small></label><input className="field" type="time" name="time" value={form.time} onChange={change}/></div></div>
    <div className="form-grid"><div><label className="form-label">Priority</label><select className="field" name="priority" value={form.priority} onChange={change}><option>Low</option><option>Medium</option><option>High</option></select></div><div><label className="form-label">Category</label><select className="field" name="category" value={form.category} onChange={change}>{categories.map(c=><option key={c}>{c}</option>)}</select></div></div>
    {error&&<p className="form-error">{error}</p>}<div className="modal-actions"><button type="button" className="button button-ghost" onClick={onClose}>Cancel</button><button className="button button-primary">{task?'Save changes':'Add task'}</button></div></form></div>
}
function CategoriesPage({categories,tasks,onChange,onMoveTasks,notify}) {
  const [name,setName]=useState(''),[editing,setEditing]=useState(null)
  const save=e=>{e.preventDefault();const value=name.trim();if(!value)return;if(categories.some(c=>c.toLowerCase()===value.toLowerCase()&&c!==editing)){notify('That category already exists');return}if(editing){onChange(categories.map(c=>c===editing?value:c));onMoveTasks(tasks.map(t=>t.category===editing?{...t,category:value}:t));notify('Category updated')}else{onChange([...categories,value]);notify('Category created')}setName('');setEditing(null)}
  const remove=category=>{if(!window.confirm('Delete '+category+'? Tasks in this category will be moved to Other.'))return;const fallback=categories.includes('Other')&&category!=='Other'?'Other':categories.find(c=>c!==category)||'Other';onChange(categories.filter(c=>c!==category));onMoveTasks(tasks.map(t=>t.category===category?{...t,category:fallback}:t));notify('Category deleted')}
  return <section className="settings-layout"><div className="settings-card"><span className="eyebrow">ORGANIZE YOUR WORK</span><h2>Your categories</h2><p>Create labels that make your tasks easier to find.</p><form className="category-form" onSubmit={save}><input className="field" value={name} onChange={e=>setName(e.target.value)} placeholder="Category name" maxLength={30}/><button className="button button-primary"><Plus size={16}/>{editing?'Save':'Add'}</button>{editing&&<button type="button" className="button button-ghost" onClick={()=>{setEditing(null);setName('')}}>Cancel</button>}</form></div><div className="category-list">{categories.map(category=><div className="category-row" key={category}><div className="category-icon"><Tags size={16}/></div><b>{category}</b><span>{tasks.filter(t=>t.category===category).length} tasks</span><button className="icon-button" onClick={()=>{setEditing(category);setName(category)}} aria-label={'Edit '+category}><Pencil size={15}/></button><button className="icon-button danger-hover" onClick={()=>remove(category)} aria-label={'Delete '+category}><Trash2 size={15}/></button></div>)}</div></section>
}
function SettingsPage({settings,theme,onSettings,onTheme,onClear}) {
  const [name,setName]=useState(settings.name||'')
  useEffect(()=>setName(settings.name||''),[settings.name])
  return <section className="settings-layout"><div className="settings-card"><span className="eyebrow">YOUR WORKSPACE</span><h2>Personal details</h2><p>Make DailyFlow feel a little more like yours.</p><label className="form-label">Your name</label><div className="settings-inline"><input className="field" value={name} maxLength={40} onChange={e=>setName(e.target.value)} placeholder="How should we greet you?"/><button className="button button-primary" onClick={()=>onSettings({name:name.trim()})}>Save</button></div></div>
  <div className="settings-card"><span className="eyebrow">MAKE YOURSELF AT HOME</span><h2>Appearance</h2><p>Choose the theme that works best for you.</p><div className="theme-options"><button className={theme==='light'?'theme-option chosen':'theme-option'} onClick={()=>onTheme('light')}><Sun size={18}/>Light mode</button><button className={theme==='dark'?'theme-option chosen':'theme-option'} onClick={()=>onTheme('dark')}><Moon size={18}/>Dark mode</button></div></div>
  <div className="settings-card danger-card"><span className="eyebrow">DATA MANAGEMENT</span><h2>Clear your tasks</h2><p>Your tasks and categories are saved only in this browser. Clearing tasks cannot be undone.</p><button className="button button-danger" onClick={onClear}><Trash2 size={16}/> Clear all tasks</button></div></section>
}
