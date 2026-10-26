import { useEffect, useState } from "react";
import { Send, Plus, Pencil, X, Check } from "lucide-react";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { fetchMessages, fetchTasks, createTask, updateTask } from "../features/chat/chatSlice";
import { fetchProject } from "../features/projects/projectSlice";
import { getSocket } from "../services/socket";

const columns = ["Backlog", "In Progress", "Review", "Done"];

export const TeamWorkspacePage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const project = useSelector((state) => state.projects.current);
  const { messages, tasks, onlineUsers } = useSelector((state) => state.chat);
  const [message, setMessage] = useState("");
  const [taskTitle, setTaskTitle] = useState("");
  const [taskStatus, setTaskStatus] = useState("Backlog");
  const [editingTask, setEditingTask] = useState(null);
  const [savingTask, setSavingTask] = useState(false);
  const [creatingTask, setCreatingTask] = useState(false);

  useEffect(() => {
    dispatch(fetchProject(id));
    dispatch(fetchMessages(id));
    dispatch(fetchTasks(id));
    getSocket()?.emit("project:join", id);
    return () => getSocket()?.emit("project:leave", id);
  }, [dispatch, id]);

  const sendMessage = (event) => {
    event.preventDefault();
    if (!message.trim()) return;
    getSocket()?.emit("message:send", { projectId: id, content: message });
    setMessage("");
  };

  const addTask = async (event) => {
    event.preventDefault();
    if (!taskTitle.trim()) return toast.error("Task title is required");
    if (creatingTask) return;
    setCreatingTask(true);
    try {
      await dispatch(createTask({ projectId: id, payload: { title: taskTitle.trim(), status: taskStatus } })).unwrap();
      setTaskTitle("");
      setTaskStatus("Backlog");
      toast.success("Task created");
    } catch (error) {
      toast.error(error?.message || "Could not create task");
    } finally {
      setCreatingTask(false);
    }
  };

  const saveTask = async (event) => {
    event.preventDefault();
    if (!editingTask.title.trim()) return toast.error("Task title is required");
    setSavingTask(true);
    try {
      await dispatch(updateTask({
        id: editingTask._id,
        payload: { title: editingTask.title.trim(), description: editingTask.description || "", status: editingTask.status }
      })).unwrap();
      setEditingTask(null);
      toast.success("Task updated");
    } catch (error) {
      toast.error(error?.message || "Could not update task");
    } finally {
      setSavingTask(false);
    }
  };

  const changeStatus = async (task, status) => {
    if (task.status === status) return;
    try {
      await dispatch(updateTask({ id: task._id, payload: { status } })).unwrap();
      toast.success(`Moved to ${status}`);
    } catch (error) {
      toast.error(error?.message || "Could not move task");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="eyebrow">Workspace</p>
          <h1 className="page-title mt-2">{project?.title || "Project workspace"}</h1>
          <p className="mt-2 text-sm text-slate-400">{project?.announcement || "No active announcement yet."}</p>
        </div>
        <div className="rounded-lg border border-white/10 px-4 py-3 text-sm text-slate-300">{onlineUsers.length} online</div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <section className="glass rounded-xl p-5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="section-heading">Task board</h2>
            <form onSubmit={addTask} className="flex flex-1 justify-end gap-2">
              <input className="input max-w-xs" placeholder="New task" value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} />
              <select className="input w-auto" value={taskStatus} onChange={(e) => setTaskStatus(e.target.value)} aria-label="New task status">
                {columns.map((column) => <option key={column}>{column}</option>)}
              </select>
              <button disabled={creatingTask} className="btn-primary"><Plus size={16} /></button>
            </form>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
            {columns.map((column) => (
              <div key={column} className="rounded-xl border border-white/10 bg-black/10 p-3">
                <h3 className="mb-3 text-sm font-bold text-slate-300">{column}</h3>
                <div className="space-y-3">
                  {tasks.filter((task) => (columns.includes(task.status) ? task.status : "Backlog") === column).map((task) => (
                    <div
                      key={task._id}
                      className="rounded-lg bg-white/[0.07] p-3 text-left text-sm hover:bg-white/10"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-semibold">{task.title}</span>
                        <button type="button" className="text-slate-400 hover:text-white" onClick={() => setEditingTask({ ...task, description: task.description || "", status: columns.includes(task.status) ? task.status : "Backlog" })} aria-label={`Edit ${task.title}`}><Pencil size={14} /></button>
                      </div>
                      {task.description && <p className="mt-2 text-xs leading-5 text-slate-400">{task.description}</p>}
                      {task.assignedTo?.name && <span className="mt-2 block text-xs text-slate-500">{task.assignedTo.name}</span>}
                      <select className="input mt-3 py-1.5 text-xs" value={columns.includes(task.status) ? task.status : "Backlog"} onChange={(e) => changeStatus(task, e.target.value)} aria-label={`Move ${task.title}`}>
                        {columns.map((option) => <option key={option}>{option}</option>)}
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <aside className="glass flex min-h-[620px] flex-col rounded-xl p-5">
          <h2 className="section-heading">Team chat</h2>
          <div className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1">
            {messages.map((item) => (
              <div key={item._id} className="rounded-lg bg-white/[0.06] p-3">
                <p className="text-sm font-semibold">{item.sender?.name || "Teammate"}</p>
                <p className="mt-1 text-sm text-slate-300">{item.content}</p>
              </div>
            ))}
          </div>
          <form onSubmit={sendMessage} className="mt-4 flex gap-2">
            <input className="input" placeholder="Write a message" value={message} onChange={(e) => setMessage(e.target.value)} />
            <button className="btn-primary"><Send size={16} /></button>
          </form>
        </aside>
      </div>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="glass rounded-xl p-5">
          <h2 className="text-xl font-bold">Files</h2>
          <p className="mt-3 text-sm text-slate-400">Project file links are stored on the project record and ready for a storage provider integration.</p>
        </div>
        <div className="glass rounded-xl p-5">
          <h2 className="text-xl font-bold">Activity</h2>
          <p className="mt-3 text-sm text-slate-400">Live task, chat, member, and announcement updates are streamed through the workspace socket room.</p>
        </div>
      </section>

      {editingTask && <div className="fixed inset-0 z-50 grid place-items-center bg-ink/80 p-4 backdrop-blur-sm" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditingTask(null); }}>
        <form onSubmit={saveTask} className="glass w-full max-w-lg rounded-2xl p-6" role="dialog" aria-modal="true" aria-labelledby="edit-task-title">
          <div className="flex items-center justify-between"><h2 id="edit-task-title" className="text-xl font-bold">Edit task</h2><button type="button" className="icon-button" onClick={() => setEditingTask(null)} aria-label="Close"><X size={17} /></button></div>
          <label className="mt-5 block text-sm text-slate-300">Title<input className="input mt-2" value={editingTask.title} onChange={(e) => setEditingTask({ ...editingTask, title: e.target.value })} maxLength={120} /></label>
          <label className="mt-4 block text-sm text-slate-300">Description<textarea className="input mt-2 min-h-24" value={editingTask.description} onChange={(e) => setEditingTask({ ...editingTask, description: e.target.value })} maxLength={1000} /></label>
          <label className="mt-4 block text-sm text-slate-300">Status<select className="input mt-2" value={editingTask.status} onChange={(e) => setEditingTask({ ...editingTask, status: e.target.value })}>{columns.map((option) => <option key={option}>{option}</option>)}</select></label>
          <div className="mt-6 flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={() => setEditingTask(null)}>Cancel</button><button disabled={savingTask} className="btn-primary"><Check size={16} />{savingTask ? "Saving…" : "Save changes"}</button></div>
        </form>
      </div>}
    </div>
  );
};
