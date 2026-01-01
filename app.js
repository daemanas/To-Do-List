document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const taskInput = document.getElementById('taskInput');
    const addTaskBtn = document.getElementById('addTask');
    const taskList = document.getElementById('taskList');
    const taskCount = document.getElementById('taskCount');
    const clearCompletedBtn = document.getElementById('clearCompleted');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const todoApp = document.querySelector('.todo-app');
    
    // App State
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let currentFilter = 'all';
    
    // Initialize app with animation
    todoApp.style.opacity = '0';
    todoApp.style.transform = 'translateY(20px)';
    
    setTimeout(() => {
        todoApp.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        todoApp.style.opacity = '1';
        todoApp.style.transform = 'translateY(0)';
        
        renderTasks();
        updateTaskCount();
    }, 300);
    
    // Event Listeners
    addTaskBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', e => {
        if (e.key === 'Enter') addTask();
    });
    
    clearCompletedBtn.addEventListener('click', clearCompleted);
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderTasks();
        });
    });
    
    // Functions
    function addTask() {
        const taskText = taskInput.value.trim();
        if (taskText === '') {
            // Shake animation for empty input
            taskInput.classList.add('shake');
            setTimeout(() => taskInput.classList.remove('shake'), 500);
            return;
        }
        
        const newTask = {
            id: Date.now(),
            text: taskText,
            completed: false,
            createdAt: new Date().toISOString()
        };
        
        // Add task with animation
        tasks.push(newTask);
        saveToLocalStorage();
        renderTasks();
        updateTaskCount();
        
        // Success feedback
        addTaskBtn.innerHTML = '<i class="fas fa-check"></i> Added!';
        setTimeout(() => {
            addTaskBtn.innerHTML = '<i class="fas fa-plus"></i> Add';
        }, 1000);
        
        taskInput.value = '';
        taskInput.focus();
    }
    
    function deleteTask(id) {
        // Find the task element
        const taskElement = document.querySelector(`[data-id="${id}"]`);
        
        // Add delete animation
        if (taskElement) {
            taskElement.classList.add('delete-animation');
            
            // Wait for animation to complete before removing
            setTimeout(() => {
                tasks = tasks.filter(task => task.id !== id);
                saveToLocalStorage();
                renderTasks();
                updateTaskCount();
            }, 300);
        } else {
            // If element not found, just remove from data
            tasks = tasks.filter(task => task.id !== id);
            saveToLocalStorage();
            renderTasks();
            updateTaskCount();
        }
    }
    
    function toggleTaskStatus(id) {
        tasks = tasks.map(task => {
            if (task.id === id) {
                return { ...task, completed: !task.completed };
            }
            return task;
        });
        
        saveToLocalStorage();
        renderTasks();
        updateTaskCount();
    }
    
    function editTask(id) {
        const task = tasks.find(task => task.id === id);
        if (!task) return;
        
        const newText = prompt('Edit task:', task.text);
        if (newText === null || newText.trim() === '') return;
        
        tasks = tasks.map(task => {
            if (task.id === id) {
                return { ...task, text: newText.trim() };
            }
            return task;
        });
        
        saveToLocalStorage();
        renderTasks();
    }
    
    function clearCompleted() {
        tasks = tasks.filter(task => !task.completed);
        saveToLocalStorage();
        renderTasks();
        updateTaskCount();
    }
    
    function renderTasks() {
        taskList.innerHTML = '';
        
        let filteredTasks = tasks;
        if (currentFilter === 'active') {
            filteredTasks = tasks.filter(task => !task.completed);
        } else if (currentFilter === 'completed') {
            filteredTasks = tasks.filter(task => task.completed);
        }
        
        if (filteredTasks.length === 0) {
            const emptyMessage = document.createElement('li');
            emptyMessage.textContent = 'No tasks to display';
            emptyMessage.style.textAlign = 'center';
            emptyMessage.style.padding = '20px 0';
            emptyMessage.style.color = '#aaa';
            taskList.appendChild(emptyMessage);
            return;
        }
        
        filteredTasks.forEach(task => {
            const taskItem = document.createElement('li');
            taskItem.className = `task-item ${task.completed ? 'completed' : ''}`;
            taskItem.setAttribute('data-id', task.id);
            
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.className = 'task-checkbox';
            checkbox.checked = task.completed;
            checkbox.addEventListener('change', () => toggleTaskStatus(task.id));
            
            const taskText = document.createElement('span');
            taskText.className = 'task-text';
            taskText.textContent = task.text;
            
            // Add date info
            const taskDate = document.createElement('small');
            taskDate.className = 'task-date';
            const taskCreatedDate = new Date(task.createdAt);
            taskDate.textContent = taskCreatedDate.toLocaleDateString();
            
            const actionsDiv = document.createElement('div');
            actionsDiv.className = 'task-actions';
            
            const editBtn = document.createElement('button');
            editBtn.className = 'edit-btn';
            editBtn.innerHTML = '<i class="fas fa-edit"></i>';
            editBtn.title = 'Edit Task';
            editBtn.addEventListener('click', () => editTask(task.id));
            
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'delete-btn';
            deleteBtn.innerHTML = '<i class="fas fa-trash"></i>';
            deleteBtn.title = 'Delete Task';
            deleteBtn.addEventListener('click', () => deleteTask(task.id));
            
            actionsDiv.appendChild(editBtn);
            actionsDiv.appendChild(deleteBtn);
            
            // Create task content wrapper
            const taskContentDiv = document.createElement('div');
            taskContentDiv.className = 'task-content';
            
            // Add text and date to content wrapper
            taskContentDiv.appendChild(taskText);
            taskContentDiv.appendChild(taskDate);
            
            // Assemble the task item
            taskItem.appendChild(checkbox);
            taskItem.appendChild(taskContentDiv);
            taskItem.appendChild(actionsDiv);
            
            // Add with animation delay based on position
            taskItem.style.animationDelay = `${filteredTasks.indexOf(task) * 0.05}s`;
            taskList.appendChild(taskItem);
        });
    }
    
    function updateTaskCount() {
        const activeTasks = tasks.filter(task => !task.completed).length;
        taskCount.textContent = `${activeTasks} task${activeTasks !== 1 ? 's' : ''} left`;
    }
    
    function saveToLocalStorage() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }
});