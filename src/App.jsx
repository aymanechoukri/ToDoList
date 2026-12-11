import { useEffect, useMemo, useState } from 'react'
import Dashboard, { DaySummary, TaskSection } from './components/dashboard/Dashboard.jsx'
import TaskModal from './components/tasks/TaskModal.jsx'
import { CategoriesPage, SettingsPage } from './pages/Preferences.jsx'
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
    if(['Upcoming','All Tasks','Completed'].includes(page) && status==='Active') list=list.filter(t=>!t.completed)
    if(['Upcoming','All Tasks','Completed'].includes(page) && status==='Completed') list=list.filter(t=>t.completed)
    if(['Upcoming','All Tasks','Completed'].includes(page) && priority!=='All') list=list.filter(t=>t.priority===priority)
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
