const express = require("express");
const router = express.Router();
const Task = require("../models/Task");
const auth = require("../middleware/authMiddleware");

// Helper to calculate dynamic priority
const calculatePriority = (task) => {
  const now = new Date();
  const deadline = new Date(task.deadline);
  const timeDiff = deadline.getTime() - now.getTime();
  const daysDiff = timeDiff / (1000 * 3600 * 24);

  if (task.status === "Completed") return -1000;
  if (daysDiff < 0) return 10000 + Math.abs(daysDiff); // overdue
  return 1000 - daysDiff; // closer to deadline gets higher priority
};

// Get all tasks for user
router.get("/", auth, async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user.id }).sort({ createdAt: 1 });
    const tasksWithPriority = tasks.map((task) => {
      const taskObj = task.toObject();
      taskObj.priorityScore = calculatePriority(task);
      return taskObj;
    });

    // Sort: highest priority first
    tasksWithPriority.sort((a, b) => b.priorityScore - a.priorityScore);

    res.json(tasksWithPriority);
  } catch (err) {
    res.status(500).send("Server error");
  }
});

// Create task
router.post("/", auth, async (req, res) => {
  try {
    const { title, description, category, status, deadline } = req.body;
    const newTask = new Task({
      title,
      description,
      category,
      status: status || "Pending",
      deadline,
      user: req.user.id,
    });

    const task = await newTask.save();
    
    const io = req.app.get("io");
    io.emit("task_updated", { type: "CREATE", task });

    res.json(task);
  } catch (err) {
    res.status(500).send("Server error");
  }
});

// Update task
router.put("/:id", auth, async (req, res) => {
  try {
    let task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ msg: "Task not found" });
    if (task.user.toString() !== req.user.id) return res.status(401).json({ msg: "Not authorized" });

    task = await Task.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });

    const io = req.app.get("io");
    io.emit("task_updated", { type: "UPDATE", task });

    res.json(task);
  } catch (err) {
    res.status(500).send("Server error");
  }
});

// Delete task
router.delete("/:id", auth, async (req, res) => {
  try {
    let task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ msg: "Task not found" });
    if (task.user.toString() !== req.user.id) return res.status(401).json({ msg: "Not authorized" });

    await Task.findByIdAndDelete(req.params.id);

    const io = req.app.get("io");
    io.emit("task_updated", { type: "DELETE", taskId: req.params.id });

    res.json({ msg: "Task removed" });
  } catch (err) {
    res.status(500).send("Server error");
  }
});

// Get productivity insights
router.get("/insights", auth, async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user.id });
    
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === "Completed").length;
    const pending = total - completed;
    
    const today = new Date();
    today.setHours(0,0,0,0);
    const completedToday = tasks.filter((t) => t.status === "Completed" && new Date(t.updatedAt) >= today).length;

    const categories = {};
    tasks.forEach(t => {
      categories[t.category] = (categories[t.category] || 0) + 1;
    });

    let mostActiveCategory = "N/A";
    let maxCat = 0;
    for (const cat in categories) {
      if (categories[cat] > maxCat) {
        maxCat = categories[cat];
        mostActiveCategory = cat;
      }
    }

    res.json({
      totalTasks: total,
      completedTasks: completed,
      pendingTasks: pending,
      completedToday,
      mostActiveCategory
    });
  } catch (err) {
    res.status(500).send("Server error");
  }
});

module.exports = router;
