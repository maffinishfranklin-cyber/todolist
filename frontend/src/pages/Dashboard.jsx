// src/pages/Dashboard.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

const Dashboard = () => {
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
  });
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editingTask, setEditingTask] = useState({
    title: "",
    description: "",
    status: "pending",
  });
  const [error, setError] = useState("");

  const loadTasks = async () => {
    try {
      const res = await api.get("/api/tasks/");
      setTasks(res.data);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
      } else {
        setError("Failed to load tasks");
      }
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }
    loadTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const handleNewTaskChange = (e) => {
    setNewTask((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;
    try {
      await api.post("/api/tasks/", {
        title: newTask.title,
        description: newTask.description,
      });
      setNewTask({ title: "", description: "" });
      loadTasks();
    } catch {
      setError("Failed to add task");
    }
  };

  const startEditing = (task) => {
    setEditingTaskId(task.id);
    setEditingTask({
      title: task.title,
      description: task.description,
      status: task.status,
    });
  };

  const handleEditChange = (e) => {
    setEditingTask((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const saveEdit = async (id) => {
    try {
      await api.patch(`/api/tasks/${id}/`, editingTask);
      setEditingTaskId(null);
      loadTasks();
    } catch {
      setError("Failed to update task");
    }
  };

  const deleteTask = async (id) => {
    if (!window.confirm("Delete this task?")) return;
    try {
      await api.delete(`/api/tasks/${id}/`);
      loadTasks();
    } catch {
      setError("Failed to delete task");
    }
  };

  return (
    <div style={{ maxWidth: 800, margin: "30px auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <h2>Dashboard</h2>
        <button onClick={handleLogout}>Logout</button>
      </div>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {/* Add Task */}
      <div style={{ marginBottom: 20 }}>
        <h3>Add New Task</h3>
        <form onSubmit={handleAddTask}>
          <div>
            <input
              name="title"
              placeholder="Title"
              value={newTask.title}
              onChange={handleNewTaskChange}
              required
              style={{ width: "100%" }}
            />
          </div>
          <div style={{ marginTop: 8 }}>
            <textarea
              name="description"
              placeholder="Description"
              value={newTask.description}
              onChange={handleNewTaskChange}
              style={{ width: "100%" }}
            />
          </div>
          <button type="submit" style={{ marginTop: 10 }}>
            Add Task
          </button>
        </form>
      </div>

      {/* Task List */}
      <h3>Your Tasks</h3>
      {tasks.length === 0 ? (
        <p>No tasks yet.</p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0 }}>
          {tasks.map((task) => (
            <li
              key={task.id}
              style={{
                border: "1px solid #ccc",
                padding: 10,
                marginBottom: 10,
              }}
            >
              {editingTaskId === task.id ? (
                <div>
                  <input
                    name="title"
                    value={editingTask.title}
                    onChange={handleEditChange}
                    style={{ width: "100%" }}
                  />
                  <br />
                  <textarea
                    name="description"
                    value={editingTask.description}
                    onChange={handleEditChange}
                    style={{ width: "100%", marginTop: 5 }}
                  />
                  <br />
                  <select
                    name="status"
                    value={editingTask.status}
                    onChange={handleEditChange}
                    style={{ marginTop: 5 }}
                  >
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                  <br />
                  <button
                    style={{ marginTop: 5, marginRight: 5 }}
                    onClick={() => saveEdit(task.id)}
                  >
                    Save
                  </button>
                  <button
                    style={{ marginTop: 5 }}
                    onClick={() => setEditingTaskId(null)}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div>
                  <strong>{task.title}</strong> ({task.status})
                  <p>{task.description}</p>
                  <button
                    style={{ marginRight: 5 }}
                    onClick={() => startEditing(task)}
                  >
                    Edit
                  </button>
                  <button onClick={() => deleteTask(task.id)}>Delete</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Dashboard;
