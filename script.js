const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskDate = document.getElementById("taskDate");
const taskTime = document.getElementById("taskTime");
const taskPrimary = document.getElementById("taskPrimary");
const taskSecondary = document.getElementById("taskSecondary");

const taskList = document.getElementById("taskList");
const completedList = document.getElementById("completedList");

const startScreen = document.querySelector(".start-screen");
const mainScreen = document.querySelector(".main-screen");
const sections = document.querySelectorAll(".section");
const darkModeToggle = document.getElementById("darkModeToggle");

const timerDisplay = document.getElementById("timerDisplay");
const startPauseBtn = document.getElementById("startPauseBtn");
let timerInterval;

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

if (Notification.permission !== "granted") Notification.requestPermission();

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function sortTasks() {
    const priorityMap = { High: 1, Medium: 2, Low: 3 };
    tasks.sort((a, b) => priorityMap[a.primary] - priorityMap[b.primary] || a.secondary - b.secondary);
}

function renderTasks() {
    taskList.innerHTML = "";
    completedList.innerHTML = "";
    tasks.forEach((task, index) => {
        const li = document.createElement("li");
        li.className = task.completed ? "completed" : "";
        const priorityClass = `priority-${task.secondary}`;
        li.innerHTML = `
            <span class="${priorityClass}">
                ${index + 1}. ${task.title} [${task.primary} | P${task.secondary}] ${task.date} ${task.time}
            </span>
            <div>
                <button onclick="toggleComplete(${index})">${task.completed ? "Undo" : "Complete"}</button>
                <button onclick="deleteTask(${index})">Delete</button>
            </div>
        `;
        task.completed ? completedList.appendChild(li) : taskList.appendChild(li);
    });
}

function addTask(title, date, time, primary, secondary) {
    tasks.push({ title, date, time, primary, secondary, completed: false });
    sortTasks();
    saveTasks();
    renderTasks();
    scheduleNotification(title, date, time);
}

window.toggleComplete = (index) => {
    tasks[index].completed = !tasks[index].completed;
    saveTasks();
    renderTasks();
};

window.deleteTask = (index) => {
    tasks.splice(index, 1);
    saveTasks();
    renderTasks();
};

taskForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = taskInput.value.trim();
    if (!title) return;
    const secPriority = taskSecondary.value ? parseInt(taskSecondary.value) : 5;
    addTask(title, taskDate.value, taskTime.value, taskPrimary.value, secPriority);
    taskInput.value = "";
    taskDate.value = "";
    taskTime.value = "";
    taskPrimary.value = "Medium";
    taskSecondary.value = 5;
});

window.showSection = (name) => {
    startScreen.classList.add("hidden");
    mainScreen.classList.remove("hidden");
    sections.forEach((sec) => {
        sec.classList.add("hidden");
        sec.style.transform = "translateX(100%)";
        sec.style.opacity = 0;
    });
    const section = document.getElementById(name + "Section");
    section.classList.remove("hidden");
    setTimeout(() => {
        section.style.transform = "translateX(0)";
        section.style.opacity = 1;
    }, 50);
};

window.goBack = () => {
    startScreen.classList.remove("hidden");
    mainScreen.classList.add("hidden");
    sections.forEach((sec) => sec.classList.add("hidden"));
};

darkModeToggle.addEventListener("change", (e) => {
    document.body.classList.toggle("dark-mode", e.target.checked);
    document.body.classList.toggle("light-mode", !e.target.checked);
});

function formatTime(seconds) {
    const m = Math.floor(seconds / 60).toString().padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
}

function startTimer(minutes, seconds) {
    let remaining = minutes * 60 + seconds;
    timerDisplay.textContent = formatTime(remaining);
    timerInterval = setInterval(() => {
        if (remaining > 0) {
            remaining--;
            timerDisplay.textContent = formatTime(remaining);
        } else clearInterval(timerInterval);
    }, 1000);
}

startPauseBtn.addEventListener("click", () => {
    const minutes = parseInt(document.getElementById("timerMinutes").value) || 0;
    const seconds = parseInt(document.getElementById("timerSeconds").value) || 0;
    if (timerInterval) clearInterval(timerInterval);
    startTimer(minutes, seconds);
});

function scheduleNotification(title, date, time) {
    if (Notification.permission !== "granted") return;
    const now = new Date();
    const taskTime = new Date(date + "T" + time);
    const diff = taskTime - now;
    if (diff > 0) setTimeout(() => { new Notification("Task Reminder", { body: title }); }, diff);
}

renderTasks();