let tasksData = {
    todo: [],
    progress: [],
    done: []
};

const todo = document.querySelector("#todo");
const progress = document.querySelector("#progress");
const done = document.querySelector("#done");

const columns = [todo, progress, done];

let dragElement = null;

// Modal elements
const toggleModalButton = document.querySelector("#toggle-modal");
const modal = document.querySelector(".modal");
const modalBg = document.querySelector(".modal .bg");

const addTaskButton = document.querySelector("#add-new-task");

const taskTitleInput = document.querySelector("#task-title-input");
const taskDescInput = document.querySelector("#task-desc-input");


// localStorage
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasksData));
}


// Create task element
function createTask(task) {

    const div = document.createElement("div");

    div.classList.add("task");
    div.setAttribute("draggable", "true");

    const title = document.createElement("h2");
    title.textContent = task.title;

    const desc = document.createElement("p");
    desc.textContent = task.desc;

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.classList.add("delete-btn");

    div.appendChild(title);
    div.appendChild(desc);
    div.appendChild(deleteButton);

    return div;
}


// Render tasks on the board
function renderTasks() {

    columns.forEach(column => {

        const heading = column.querySelector(".heading");

        // Remove previous tasks
        column.querySelectorAll(".task").forEach(task => task.remove());

        // Render saved tasks
        tasksData[column.id].forEach(task => {

            const taskElement = createTask(task);

            column.appendChild(taskElement);

        });

        // Update task count
        const count = column.querySelector(".heading .right");

        count.textContent = tasksData[column.id].length;

    });

}


// Load tasks 
function loadTasks() {

    const savedTasks = localStorage.getItem("tasks");

    if (savedTasks) {

        try {

            const data = JSON.parse(savedTasks);

            ["todo", "progress", "done"].forEach(id => {
                if (Array.isArray(data[id])) {
                    tasksData[id] = data[id];
                }
            });

        } catch (error) {

            console.error("Error loading tasks:", error);

        }

    }

    renderTasks();

}


// Add new task
addTaskButton.addEventListener("click", () => {

    const taskTitle = taskTitleInput.value.trim();
    const taskDesc = taskDescInput.value.trim();

    if (taskTitle === "") {
        alert("Please enter a task title!");
        return;
    }

    const newTask = {
        title: taskTitle,
        desc: taskDesc
    };

    tasksData.todo.push(newTask);

    saveTasks();
    renderTasks();

    // Clear inputs
    taskTitleInput.value = "";
    taskDescInput.value = "";

    // Close modal
    modal.classList.remove("active");

});


// Open modal
toggleModalButton.addEventListener("click", () => {
    modal.classList.add("active");
});


// Close modal
modalBg.addEventListener("click", () => {
    modal.classList.remove("active");
});


// Drag start
document.addEventListener("dragstart", (e) => {
    const task = e.target.closest(".task");
    if (!task) return;
    dragElement = task;
    e.dataTransfer.effectAllowed = "move";
    setTimeout(() => {
        task.classList.add("dragging");
    }, 0);

});


// Drag end
document.addEventListener("dragend", () => {
    if (dragElement) {
        dragElement.classList.remove("dragging");
    }
    dragElement = null;

});


// Add drag events to columns
function addDragEventOnColumn(column) {
    column.addEventListener("dragenter", (e) => {
        e.preventDefault();
        column.classList.add("hover-over");
    });


    column.addEventListener("dragleave", (e) => {
        if (!column.contains(e.relatedTarget)) {
            column.classList.remove("hover-over");
        }
    });


    column.addEventListener("dragover", (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
    });


    column.addEventListener("drop", (e) => {
        e.preventDefault();
        column.classList.remove("hover-over");
        if (!dragElement) return;
        const oldColumn = dragElement.parentElement;
        const taskIndex = [...oldColumn.querySelectorAll(".task")]
            .indexOf(dragElement);
        const task = tasksData[oldColumn.id].splice(taskIndex, 1)[0];
        tasksData[column.id].push(task);

        saveTasks();
        renderTasks();

        dragElement = null;

    });

}


// Delete task 
document.addEventListener("click", (e) => {
    if (!e.target.classList.contains("delete-btn")) return;
    const taskElement = e.target.closest(".task");
    const column = taskElement.parentElement;
    const taskIndex = [...column.querySelectorAll(".task")]
        .indexOf(taskElement);
    tasksData[column.id].splice(taskIndex, 1);

    saveTasks();
    renderTasks();

});


// Initialize drag 
columns.forEach(column => {
    addDragEventOnColumn(column);
});


// Load saved data when page opens
loadTasks();
