import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
export default function TaskModal({task,categories,initialDate,onClose,onSave}) {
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
