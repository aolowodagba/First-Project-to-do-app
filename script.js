document.addEventListener('DOMContentLoaded', () => {
    // State
    let todos = JSON.parse(localStorage.getItem('premium-todos')) || [];
    let currentFilter = 'all';

    // DOM Elements
    const form = document.getElementById('todo-form');
    const input = document.getElementById('todo-input');
    const todoList = document.getElementById('todo-list');
    const itemsLeft = document.getElementById('items-left');
    const clearCompletedBtn = document.getElementById('clear-completed');
    const filterBtns = document.querySelectorAll('.filter-btn');

    // Init
    renderTodos();

    // Event Listeners
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = input.value.trim();
        if (text) {
            addTodo(text);
            input.value = '';
        }
    });

    todoList.addEventListener('click', (e) => {
        // Find if target or its parent matches
        const deleteBtn = e.target.closest('.delete-btn');
        const checkboxContainer = e.target.closest('.checkbox-container');
        
        if (deleteBtn) {
            const id = parseInt(deleteBtn.closest('.todo-item').dataset.id);
            deleteTodo(id, deleteBtn.closest('.todo-item'));
        } else if (checkboxContainer) {
            const id = parseInt(checkboxContainer.closest('.todo-item').dataset.id);
            // small delay to allow animation frame, but typically toggle happens gracefully
            setTimeout(() => toggleTodo(id), 50);
        }
    });

    clearCompletedBtn.addEventListener('click', clearCompleted);

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderTodos();
        });
    });

    // Functions
    function saveTodos() {
        localStorage.setItem('premium-todos', JSON.stringify(todos));
        updateStats();
    }

    function addTodo(text) {
        const newTodo = {
            id: Date.now(),
            text,
            completed: false
        };
        todos.unshift(newTodo);
        saveTodos();
        renderTodos();
    }

    function toggleTodo(id) {
        todos = todos.map(todo => 
            todo.id === id ? { ...todo, completed: !todo.completed } : todo
        );
        saveTodos();
        renderTodos();
    }

    function deleteTodo(id, element) {
        // Add animation class before removing from state
        element.classList.add('deleting');
        
        // Wait for animation to complete before re-rendering
        setTimeout(() => {
            todos = todos.filter(todo => todo.id !== id);
            saveTodos();
            renderTodos();
        }, 300);
    }

    function clearCompleted() {
        todos = todos.filter(todo => !todo.completed);
        saveTodos();
        renderTodos();
    }

    function updateStats() {
        const activeCount = todos.filter(t => !t.completed).length;
        itemsLeft.textContent = `${activeCount} item${activeCount !== 1 ? 's' : ''} left`;
    }

    function renderTodos() {
        todoList.innerHTML = '';
        
        let filteredTodos = todos;
        if (currentFilter === 'active') {
            filteredTodos = todos.filter(t => !t.completed);
        } else if (currentFilter === 'completed') {
            filteredTodos = todos.filter(t => t.completed);
        }

        filteredTodos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            li.dataset.id = todo.id;
            
            li.innerHTML = `
                <label class="checkbox-container">
                    <input type="checkbox" ${todo.completed ? 'checked' : ''}>
                    <span class="checkmark"></span>
                </label>
                <span class="todo-text">${escapeHTML(todo.text)}</span>
                <button class="delete-btn" aria-label="Delete task">
                    <i class="fas fa-trash"></i>
                </button>
            `;
            todoList.appendChild(li);
        });
        
        updateStats();
    }

    // Helper to prevent XSS
    function escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
});
