
// Get saved tasks from localStorage
function getTasks() {
    return JSON.parse(localStorage.getItem("tasks")) || [];
}

// Save tasks to localStorage
function saveTasks(tasks) {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}


// =====================================
// TEACHER DASHBOARD
// =====================================

const taskForm = document.getElementById("taskForm");

if (taskForm) {

    taskForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const title = document.getElementById("title").value.trim();
        const description = document.getElementById("description").value.trim();
        const student = document.getElementById("student").value;
        const deadline = document.getElementById("deadline").value;

        const newTask = {
            id: Date.now().toString(),
            title: title,
            description: description,
            student: student,
            deadline: deadline,
            status: "Pending",
            notified: false
        };

        const tasks = getTasks();

        tasks.push(newTask);

        saveTasks(tasks);

        document.getElementById("message").textContent =
            "Task successfully assigned to " + student + "!";

        taskForm.reset();

    });

}


// =====================================
// STUDENT DASHBOARD
// =====================================

const studentPage = document.getElementById("taskList");

if (studentPage) {

    // Identify student using URL
    const params = new URLSearchParams(window.location.search);
    const studentName = params.get("student");

    const welcomeMessage = document.getElementById("welcomeMessage");

    if (studentName !== "Priya" && studentName !== "Aarav") {

        welcomeMessage.textContent = "Student not identified";

        studentPage.textContent =
            "Please open your personal dashboard link provided by your teacher.";

    } else {

        welcomeMessage.textContent = "Welcome, " + studentName + "!";

        let currentNotificationId = null;

        // Display tasks
        function renderTasks() {

            const tasks = getTasks();

            const studentTasks = tasks.filter(function(task) {
                return task.student === studentName;
            });

            studentPage.innerHTML = "";

            if (studentTasks.length === 0) {
                studentPage.textContent = "No tasks assigned yet.";
                return;
            }

            studentTasks.forEach(function(task) {

                const card = document.createElement("div");

                card.className = "task-card";

                if (task.status === "Completed") {
                    card.classList.add("completed");
                }

                card.id = "task-" + task.id;

                const heading = document.createElement("h3");
                heading.textContent = task.title;

                const description = document.createElement("p");
                description.textContent = task.description;

                const deadline = document.createElement("p");
                deadline.textContent = "Deadline: " + task.deadline;

                const status = document.createElement("p");
                status.className = "status";
                status.textContent = "Status: " + task.status;

                card.appendChild(heading);
                card.appendChild(description);
                card.appendChild(deadline);
                card.appendChild(status);

                if (task.status === "Pending") {

                    const completeButton = document.createElement("button");

                    completeButton.textContent = "Mark Completed";

                    completeButton.addEventListener("click", function() {
                        markCompleted(task.id);
                    });

                    card.appendChild(completeButton);
                }

                studentPage.appendChild(card);

            });
        }


        // Show next new task notification
        function showNextNotification() {

            if (currentNotificationId !== null) {
                return;
            }

            const tasks = getTasks();

            const newTask = tasks.find(function(task) {
                return task.student === studentName &&
                       task.notified === false;
            });

            if (!newTask) {
                return;
            }

            // Mark notification as shown
            newTask.notified = true;
            saveTasks(tasks);

            currentNotificationId = newTask.id;

            const popup = document.getElementById("popup");
            const popupMessage = document.getElementById("popupMessage");

            popupMessage.textContent =
                newTask.title + " — Deadline: " + newTask.deadline;

            popup.style.display = "flex";

        }


        // Mark task as completed
        function markCompleted(taskId) {

            const tasks = getTasks();

            const updatedTasks = tasks.map(function(task) {

                if (task.id === taskId && task.student === studentName) {
                    task.status = "Completed";
                }

                return task;

            });

            saveTasks(updatedTasks);

            renderTasks();

        }


        // Close notification and show next pending notification
        function closeNotification() {

            document.getElementById("popup").style.display = "none";

            currentNotificationId = null;

            renderTasks();

            showNextNotification();

        }


        // View task from popup
        document.getElementById("viewTask").addEventListener("click", function() {

            const taskId = currentNotificationId;

            closeNotification();

            if (taskId) {
                const taskCard = document.getElementById("task-" + taskId);

                if (taskCard) {
                    taskCard.scrollIntoView({
                        behavior: "smooth",
                        block: "center"
                    });
                }
            }

        });


        // Close popup button
        document.getElementById("closePopup").addEventListener("click", function() {
            closeNotification();
        });


        // Initial loading
        renderTasks();
        showNextNotification();


        // Update dashboard when teacher assigns a task in another tab
        window.addEventListener("storage", function(event) {

            if (event.key === "tasks") {
                renderTasks();
                showNextNotification();
            }

        });

    }

}
