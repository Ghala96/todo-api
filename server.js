const express = require("express");
const { Sequelize, DataTypes } = require("sequelize");

const app = express();
const PORT = 3000;

app.use(express.json());

const cors = require("cors");
app.use(cors());


const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: "./database.sqlite",
});

// Task Model
const Task = sequelize.define("Task", {
  title: {
    type: DataTypes.STRING,
    allowNull: false, 
  },
  description: {
    type: DataTypes.STRING,
    allowNull: true, 
  },
  completed: {
    type: DataTypes.BOOLEAN,
    defaultValue: false, // default false
  },
});

// Sync DB
(async () => {
  try {
    await sequelize.sync();
    console.log("DB synced ✅");
  } catch (err) {
    console.log("DB error:", err);
  }
})();

//  GET test
app.get("/", (req, res) => {
  res.send("Todo API working ✅");
});

// 1 Add new task
app.post("/tasks", async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title) {
      return res.status(400).json({ error: "title is required" });
    }

    const task = await Task.create({
      title,
      description: description || null,
      completed: false,
    });

    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2  View all tasks
app.get("/tasks", async (req, res) => {
  try {
    const tasks = await Task.findAll({ order: [["id", "DESC"]] });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3 View single task by ID
app.get("/tasks/:id", async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id);

    if (!task) return res.status(404).json({ error: "Task not found" });

    res.json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4 Update a task (mark as complete OR update fields)
app.put("/tasks/:id", async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id);
    if (!task) return res.status(404).json({ error: "Task not found" });

    const { title, description, completed } = req.body;

    
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (completed !== undefined) task.completed = Boolean(completed);

    await task.save();
    res.json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5 Delete a task
app.delete("/tasks/:id", async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id);
    if (!task) return res.status(404).json({ error: "Task not found" });

    await task.destroy();
    res.json({ message: "Task deleted ✅" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
