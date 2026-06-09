import { useEffect, useState } from "react";
import { Send, Plus } from "lucide-react";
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
    if (!taskTitle.trim()) return;
    await dispatch(createTask({ projectId: id, payload: { title: taskTitle } }));
    setTaskTitle("");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-semibold uppercase text-mint">Workspace</p>
          <h1 className="mt-2 text-4xl font-black">{project?.title || "Project workspace"}</h1>
          <p className="mt-2 text-slate-400">{project?.announcement || "No active announcement yet."}</p>
        </div>
        <div className="rounded-lg border border-white/10 px-4 py-3 text-sm text-slate-300">{onlineUsers.length} online</div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <section className="glass rounded-xl p-5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-bold">Task board</h2>
            <form onSubmit={addTask} className="flex flex-1 justify-end gap-2">
              <input className="input max-w-xs" placeholder="New task" value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} />
              <button className="btn-primary"><Plus size={16} /></button>
            </form>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
            {columns.map((column) => (
              <div key={column} className="rounded-xl border border-white/10 bg-black/10 p-3">
                <h3 className="mb-3 text-sm font-bold text-slate-300">{column}</h3>
                <div className="space-y-3">
                  {tasks.filter((task) => task.status === column).map((task) => (
                    <button
                      key={task._id}
                      className="w-full rounded-lg bg-white/[0.07] p-3 text-left text-sm hover:bg-white/10"
                      onClick={() => dispatch(updateTask({ id: task._id, payload: { status: columns[(columns.indexOf(task.status) + 1) % columns.length] } }))}
                    >
                      <span className="font-semibold">{task.title}</span>
                      {task.assignedTo?.name && <span className="mt-2 block text-xs text-slate-500">{task.assignedTo.name}</span>}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <aside className="glass flex min-h-[620px] flex-col rounded-xl p-5">
          <h2 className="text-xl font-bold">Team chat</h2>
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
    </div>
  );
};
