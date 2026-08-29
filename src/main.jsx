import React, {useEffect, useMemo, useState} from "react";
import {createRoot} from "react-dom/client";
import {Bell, Check, ChevronDown, Clock3, MoreVertical, Plus, Trash2, X} from "lucide-react";
import "./styles.css";

const KEY="olive-bubble-tasks-v1";

function loadTasks(){
  try { return JSON.parse(localStorage.getItem(KEY)) || []; }
  catch { return []; }
}
function pad(n){ return String(n).padStart(2,"0"); }
function formatTime(value){
  if(!value) return "";
  const d=new Date(value), h=d.getHours(), m=d.getMinutes();
  return `${h%12||12}:${pad(m)} ${h>=12?"PM":"AM"}`;
}
function formatDate(value){
  const d=new Date(value), now=new Date();
  const a=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  const b=new Date(d.getFullYear(),d.getMonth(),d.getDate());
  const diff=Math.round((b-a)/86400000);
  if(diff===0) return "Today";
  if(diff===1) return "Tomorrow";
  return d.toLocaleDateString(undefined,{month:"short",day:"numeric"});
}
function defaultReminder(){
  const d=new Date(Date.now()+60*60*1000);
  d.setSeconds(0,0);
  return d.toISOString().slice(0,16);
}

function App(){
  const [tasks,setTasks]=useState(loadTasks);
  const [filter,setFilter]=useState("active");
  const [showCreate,setShowCreate]=useState(false);
  const [menu,setMenu]=useState(null);
  const [editing,setEditing]=useState(null);
  const [permission,setPermission]=useState(Notification?.permission || "default");

  useEffect(()=>localStorage.setItem(KEY,JSON.stringify(tasks)),[tasks]);

  useEffect(()=>{
    const tick=()=>{
      const now=Date.now();
      setTasks(prev=>prev.map(t=>{
        if(!t.completed && t.alarmEnabled && t.reminder && !t.notified && new Date(t.reminder).getTime()<=now){
          if("Notification" in window && Notification.permission==="granted"){
            new Notification("Task Reminder",{body:t.title});
          }
          try{
            const ctx=new (window.AudioContext||window.webkitAudioContext)();
            const o=ctx.createOscillator(), g=ctx.createGain();
            o.connect(g); g.connect(ctx.destination); o.frequency.value=880; g.gain.value=.08;
            o.start(); o.stop(ctx.currentTime+.6);
          }catch{}
          return {...t,notified:true};
        }
        return t;
      }));
    };
    const id=setInterval(tick,15000);
    tick();
    return()=>clearInterval(id);
  },[]);

  async function enableNotifications(){
    if(!("Notification" in window)) return;
    const p=await Notification.requestPermission();
    setPermission(p);
  }

  function saveTask(data){
    if(editing){
      setTasks(ts=>ts.map(t=>t.id===editing.id?{...t,...data,notified:false}:t));
      setEditing(null);
    }else{
      setTasks(ts=>[{id:crypto.randomUUID(),createdAt:new Date().toISOString(),completed:false,notified:false,...data},...ts]);
    }
    setShowCreate(false);
  }

  function toggle(id){
    setTasks(ts=>ts.map(t=>t.id===id?{...t,completed:!t.completed,notified:false}:t));
  }
  function remove(id){ setTasks(ts=>ts.filter(t=>t.id!==id)); setMenu(null); }
  function setPriority(id,p){ setTasks(ts=>ts.map(t=>t.id===id?{...t,priority:p}:t)); setMenu(null); }

  const visible=useMemo(()=>tasks
    .filter(t=>filter==="active"?!t.completed:filter==="done"?t.completed:true)
    .sort((a,b)=>(a.completed-b.completed)||((a.reminder||"").localeCompare(b.reminder||""))),[tasks,filter]);

  return <div className="app">
    <header className="header">
      <div>
        <div className="eyebrow">OLIVE · FOCUS</div>
        <h1>{new Date().getHours()<12?"Good morning":new Date().getHours()<18?"Good afternoon":"Good evening"}</h1>
        <p>Keep the important things close.</p>
      </div>
      <button className="iconBubble" onClick={enableNotifications} title="Enable reminders"><Bell size={20}/></button>
    </header>

    {permission!=="granted" && <button className="notice" onClick={enableNotifications}>
      <Bell size={17}/> Enable notifications for reminders <span>›</span>
    </button>}

    <nav className="tabs">
      {["active","all","done"].map(x=><button key={x} className={filter===x?"selected":""} onClick={()=>setFilter(x)}>
        {x==="active"?"Today":x==="all"?"All":"Done"}
      </button>)}
    </nav>

    <main>
      {visible.length===0 ? <div className="empty">
        <div className="orb"><Check size={28}/></div>
        <h2>You're all clear</h2><p>No tasks here yet.</p>
        <button className="primary" onClick={()=>setShowCreate(true)}><Plus size={18}/> Create a task</button>
      </div> : <div className="list">
        {visible.map(t=><TaskCard key={t.id} task={t} onToggle={toggle} onMenu={setMenu} menu={menu}
          onPriority={setPriority} onEdit={(x)=>{setEditing(x);setShowCreate(true);setMenu(null)}} onDelete={remove}/>)}
      </div>}
    </main>

    <button className="fab" onClick={()=>{setEditing(null);setShowCreate(true)}}><Plus size={28}/></button>

    {(showCreate) && <TaskModal task={editing} onClose={()=>{setShowCreate(false);setEditing(null)}} onSave={saveTask}/>}
  </div>
}

function TaskCard({task,onToggle,onMenu,menu,onPriority,onEdit,onDelete}){
  return <article className={`task ${task.completed?"completed":""}`}>
    <button className={`check ${task.completed?"checked":""}`} onClick={()=>onToggle(task.id)}>{task.completed&&<Check size={16}/>}</button>
    <div className="taskBody">
      <div className="taskTop"><h3>{task.title}</h3>
        <button className="dots" onClick={()=>onMenu(menu===task.id?null:task.id)}><MoreVertical size={19}/></button>
      </div>
      {task.description&&<p className="desc">{task.description}</p>}
      <div className="meta">
        {task.reminder&&<span><Clock3 size={14}/>{formatDate(task.reminder)} · {formatTime(task.reminder)}</span>}
        <span className={`priority ${task.priority}`}>● {task.priority[0].toUpperCase()+task.priority.slice(1)}</span>
      </div>
    </div>
    {menu===task.id&&<div className="taskMenu">
      <div className="menuTitle">Priority</div>
      {["mild","medium","high"].map(p=><button key={p} onClick={()=>onPriority(task.id,p)} className={task.priority===p?"activeP":""}>● {p[0].toUpperCase()+p.slice(1)}</button>)}
      <hr/>
      <button onClick={()=>onEdit(task)}>Edit task</button>
      <button className="danger" onClick={()=>onDelete(task.id)}><Trash2 size={15}/> Delete</button>
    </div>}
  </article>
}

function TaskModal({task,onClose,onSave}){
  const [title,setTitle]=useState(task?.title||"");
  const [description,setDescription]=useState(task?.description||"");
  const [priority,setPriority]=useState(task?.priority||"medium");
  const [reminder,setReminder]=useState(task?.reminder||defaultReminder());
  const [alarmEnabled,setAlarmEnabled]=useState(task?.alarmEnabled??true);

  function submit(e){
    e.preventDefault();
    if(!title.trim()) return;
    onSave({title:title.trim(),description:description.trim(),priority,reminder:alarmEnabled?new Date(reminder).toISOString():null,alarmEnabled});
  }
  return <div className="overlay">
    <form className="sheet" onSubmit={submit}>
      <div className="sheetHead"><div><div className="eyebrow">NEW MEMORY</div><h2>{task?"Edit task":"Create task"}</h2></div><button type="button" className="iconBubble" onClick={onClose}><X size={20}/></button></div>
      <label>Task name<input autoFocus value={title} onChange={e=>setTitle(e.target.value)} placeholder="What needs to be done?"/></label>
      <label>Note <textarea value={description} onChange={e=>setDescription(e.target.value)} placeholder="Add a note (optional)"/></label>
      <label>Priority
        <div className="priorityRow">{["mild","medium","high"].map(p=><button type="button" key={p} className={priority===p?"priorityPick chosen":"priorityPick"} onClick={()=>setPriority(p)}>● {p[0].toUpperCase()+p.slice(1)}</button>)}</div>
      </label>
      <label className="reminderToggle"><span><Clock3 size={17}/> Reminder</span><input type="checkbox" checked={alarmEnabled} onChange={e=>setAlarmEnabled(e.target.checked)}/></label>
      {alarmEnabled&&<label>Date & time
        <input type="datetime-local" value={reminder} onChange={e=>setReminder(e.target.value)}/>
        <small>Your device displays the time in its local timezone. The app uses a 12-hour AM/PM display on task cards.</small>
      </label>}
      <button className="primary save" type="submit">{task?"Save changes":"Save task"}</button>
    </form>
  </div>
}

createRoot(document.getElementById("root")).render(<App/>);