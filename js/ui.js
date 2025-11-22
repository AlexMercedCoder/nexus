import { login, logout, createItem, updateItem, deleteItem, getCurrentData, updateCurrentData } from './auth.js';
import { exportData, importData } from './storage.js';

const app = document.getElementById('app');

export const renderLogin = () => {
    app.innerHTML = `
        <div class="flex items-center justify-center h-full bg-secondary">
            <div class="login-container p-lg bg-primary flex flex-col gap-lg" style="border-radius: 12px; width: 100%; max-width: 420px;">
                <div class="text-center">
                    <h1 class="text-2xl font-bold mb-sm">Welcome to Nexus</h1>
                    <p class="text-secondary">Your personal workspace for notes, tasks, and maps.</p>
                </div>
                <form id="login-form" class="flex flex-col gap-md">
                    <div class="flex flex-col gap-xs">
                        <label for="username" class="text-sm font-bold text-secondary">Username</label>
                        <input type="text" id="username" required placeholder="e.g. alexmerced" class="bg-secondary">
                    </div>
                    <div class="flex flex-col gap-xs">
                        <label for="password" class="text-sm font-bold text-secondary">Password</label>
                        <input type="password" id="password" required placeholder="••••••••" class="bg-secondary">
                    </div>
                    <button type="submit" class="btn-primary w-full mt-sm">
                        Enter Workspace
                    </button>
                </form>
            </div>
        </div>
    `;

    document.getElementById('login-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = e.target.username.value;
        const password = e.target.password.value;
        await login(username, password);
    });
};

export const renderDashboard = (data) => {
    // Apply theme
    document.documentElement.setAttribute('data-theme', data.settings.theme);

    app.innerHTML = `
        <div class="flex h-full">
            <aside class="sidebar bg-secondary flex flex-col" style="width: 260px;">
                <div class="p-md flex items-center justify-between mb-sm">
                    <div class="flex items-center gap-sm truncate font-bold text-sm">
                        <span class="w-6 h-6 rounded bg-primary flex items-center justify-center text-xs border border-color">👤</span>
                        ${data.username}'s Nexus
                    </div>
                    <button id="settings-btn" class="p-xs hover:bg-hover rounded text-secondary" title="Settings">⚙️</button>
                </div>
                <div class="flex-1 overflow-y-auto px-sm">
                    <div class="mb-md">
                        <button id="add-item-btn" class="w-full btn-primary flex items-center justify-center gap-sm text-sm py-sm shadow-sm hover:shadow-md transition-all">
                            <span>+</span> New Page
                        </button>
                    </div>
                    
                    <div class="flex items-center justify-between py-xs px-sm text-secondary text-xs font-bold mb-xs">
                        <span>PAGES</span>
                    </div>
                    <div id="item-list" class="flex flex-col gap-xs pb-md">
                        ${renderItemList(data.items)}
                    </div>
                </div>
                <div class="p-md border-t border-color mt-auto">
                    <button id="logout-btn" class="w-full text-left p-sm hover:bg-hover rounded text-danger text-sm flex items-center gap-sm">
                        <span>🚪</span> Logout
                    </button>
                </div>
                
                <!-- Add Item Modal (Better than small dropdown) -->
                <div id="add-modal" class="hidden absolute inset-0 bg-black bg-opacity-20 flex items-center justify-center z-50 backdrop-blur-sm">
                     <div class="bg-primary p-lg rounded-lg shadow-xl w-full max-w-sm border border-color flex flex-col gap-md transform scale-100 transition-transform">
                        <div class="flex items-center justify-between">
                            <h3 class="font-bold">Create New Page</h3>
                            <button id="close-add-modal" class="p-xs hover:bg-hover rounded">✕</button>
                        </div>
                        <div class="grid grid-cols-1 gap-sm">
                            <button class="p-md hover:bg-hover rounded border border-color flex items-center gap-md text-left group transition-colors" data-type="note">
                                <span class="text-2xl group-hover:scale-110 transition-transform">📄</span>
                                <div>
                                    <div class="font-bold">Note</div>
                                    <div class="text-xs text-secondary">Just start writing</div>
                                </div>
                            </button>
                            <button class="p-md hover:bg-hover rounded border border-color flex items-center gap-md text-left group transition-colors" data-type="todo">
                                <span class="text-2xl group-hover:scale-110 transition-transform">☑️</span>
                                <div>
                                    <div class="font-bold">Todo List</div>
                                    <div class="text-xs text-secondary">Track tasks and goals</div>
                                </div>
                            </button>
                            <button class="p-md hover:bg-hover rounded border border-color flex items-center gap-md text-left group transition-colors" data-type="map">
                                <span class="text-2xl group-hover:scale-110 transition-transform">🗺️</span>
                                <div>
                                    <div class="font-bold">Map</div>
                                    <div class="text-xs text-secondary">Key-value data pairs</div>
                                </div>
                            </button>
                        </div>
                     </div>
                </div>
            </aside>
            <main id="main-content" class="flex-1 flex flex-col h-full overflow-hidden bg-primary relative">
                <div class="p-md border-b border-color flex items-center gap-sm md:hidden bg-primary z-10" style="display: none;" id="mobile-header">
                    <button id="mobile-menu-btn" class="p-sm rounded hover:bg-hover">☰</button>
                    <span class="font-bold">Nexus</span>
                </div>
                <div class="flex flex-col items-center justify-center h-full text-secondary gap-md">
                    <div class="text-4xl">✨</div>
                    <div class="text-lg">Select a page to start creating</div>
                </div>
            </main>
            
            <!-- Settings Modal -->
            <div id="settings-modal" class="hidden absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm">
                <div class="bg-primary p-xl rounded shadow-lg w-full max-w-md border border-color flex flex-col gap-lg">
                    <div class="flex items-center justify-between">
                        <h2 class="text-xl font-bold">Settings</h2>
                        <button id="close-settings" class="p-sm hover:bg-hover rounded">✕</button>
                    </div>
                    
                    <div class="flex flex-col gap-md">
                        <div class="flex items-center justify-between p-sm hover:bg-hover rounded">
                            <div class="flex flex-col">
                                <span class="font-bold text-sm">Dark Mode</span>
                                <span class="text-xs text-secondary">Switch between light and dark themes</span>
                            </div>
                            <div class="relative inline-block w-10 mr-2 align-middle select-none transition duration-200 ease-in">
                                <input type="checkbox" id="theme-toggle" class="toggle-checkbox absolute block w-5 h-5 rounded-full bg-white border-4 appearance-none cursor-pointer" ${data.settings.theme === 'dark' ? 'checked' : ''} style="right: 0;"/>
                                <label for="theme-toggle" class="toggle-label block overflow-hidden h-5 rounded-full bg-gray-300 cursor-pointer"></label>
                            </div>
                        </div>
                        
                        <div class="border-t border-color my-sm"></div>
                        
                        <div class="flex flex-col gap-sm">
                            <h3 class="text-xs font-bold text-secondary uppercase">Data Management</h3>
                            <button id="export-btn" class="p-sm bg-secondary hover:bg-hover rounded border border-color text-left flex items-center gap-sm text-sm">
                                <span>📤</span> Export Data (JSON)
                            </button>
                            <label class="p-sm bg-secondary hover:bg-hover rounded border border-color text-left cursor-pointer flex items-center gap-sm text-sm">
                                <span>📥</span> Import Data (JSON)
                                <input type="file" id="import-file" accept=".json" class="hidden">
                            </label>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    setupDashboardListeners(data);
};

const setupDashboardListeners = (data) => {
    // Logout
    document.getElementById('logout-btn').addEventListener('click', () => {
        logout();
        renderLogin();
    });

    // Mobile Menu
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const sidebar = document.querySelector('.sidebar');
    const mobileHeader = document.getElementById('mobile-header');
    
    // Show mobile header if on mobile (simple check, or CSS handles display)
    if (window.innerWidth <= 768) {
        mobileHeader.style.display = 'flex';
    }
    window.addEventListener('resize', () => {
        if (window.innerWidth <= 768) {
            mobileHeader.style.display = 'flex';
        } else {
            mobileHeader.style.display = 'none';
            sidebar.classList.remove('open');
        }
    });

    mobileBtn.addEventListener('click', () => {
        sidebar.classList.toggle('open');
    });

    // Close sidebar when item selected on mobile
    document.getElementById('item-list').addEventListener('click', (e) => {
        if (window.innerWidth <= 768 && e.target.closest('.item-link')) {
            sidebar.classList.remove('open');
        }
    });

    // Add Item Modal
    const addBtn = document.getElementById('add-item-btn');
    const addModal = document.getElementById('add-modal');
    const closeAddModal = document.getElementById('close-add-modal');
    
    addBtn.addEventListener('click', () => {
        addModal.classList.remove('hidden');
    });

    closeAddModal.addEventListener('click', () => {
        addModal.classList.add('hidden');
    });
    
    // Close on click outside
    addModal.addEventListener('click', (e) => {
        if (e.target === addModal) {
            addModal.classList.add('hidden');
        }
    });

    addModal.querySelectorAll('button[data-type]').forEach(btn => {
        btn.addEventListener('click', async () => {
            const type = btn.dataset.type;
            const newItem = await createItem(type, 'Untitled');
            renderDashboard(getCurrentData());
            openItem(newItem.id);
            addModal.classList.add('hidden');
        });
    });

    // Item Selection
    document.getElementById('item-list').addEventListener('click', (e) => {
        const itemEl = e.target.closest('.item-link');
        if (itemEl) {
            const id = itemEl.dataset.id;
            openItem(id);
        }
    });

    // Settings
    const settingsBtn = document.getElementById('settings-btn');
    const settingsModal = document.getElementById('settings-modal');
    const closeSettings = document.getElementById('close-settings');
    const themeToggle = document.getElementById('theme-toggle');
    const exportBtn = document.getElementById('export-btn');
    const importFile = document.getElementById('import-file');

    settingsBtn.addEventListener('click', () => settingsModal.classList.remove('hidden'));
    closeSettings.addEventListener('click', () => settingsModal.classList.add('hidden'));

    themeToggle.addEventListener('change', async (e) => {
        const newTheme = e.target.checked ? 'dark' : 'light';
        const currentData = getCurrentData();
        currentData.settings.theme = newTheme;
        await updateCurrentData(currentData);
        document.documentElement.setAttribute('data-theme', newTheme);
    });

    exportBtn.addEventListener('click', () => {
        exportData(getCurrentData());
    });

    importFile.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (file) {
            try {
                const importedData = await importData(file);
                // We might want to merge or replace. For simplicity, let's replace but keep the current user ID if we want to stay logged in as same user, 
                // OR we just overwrite everything including username if it's a full backup.
                // The prompt implies "load in from a different machines", so likely full state restore.
                // However, we are keyed by username/password hash. 
                // If we import, we should probably update the current user's data with the imported content.
                
                const currentData = getCurrentData();
                // Preserve ID but overwrite content
                const newData = { ...importedData, id: currentData.id }; 
                
                await updateCurrentData(newData);
                renderDashboard(newData);
                alert('Data imported successfully!');
                settingsModal.classList.add('hidden');
            } catch (err) {
                alert('Failed to import data: ' + err);
            }
        }
    });
};

const openItem = (id) => {
    const data = getCurrentData();
    const item = data.items.find(i => i.id === id);
    if (!item) return;

    // Highlight sidebar
    document.querySelectorAll('.item-link').forEach(el => {
        el.classList.toggle('bg-hover', el.dataset.id === id);
    });

    const main = document.getElementById('main-content');
    main.innerHTML = `
        <div class="h-full flex flex-col max-w-4xl mx-auto w-full bg-primary">
            <!-- Cover/Header Area -->
            <div class="px-lg pt-xl pb-md group relative">
                <div class="flex items-center justify-between mb-md opacity-0 group-hover:opacity-100 transition-opacity absolute top-4 right-8">
                     <button id="delete-item-btn" class="text-secondary hover:text-danger p-xs rounded text-sm flex items-center gap-xs">
                        <span>🗑️</span> Delete
                    </button>
                </div>
                <div class="text-4xl mb-sm">
                    ${getIconForType(item.type)}
                </div>
                <input type="text" id="item-title" value="${item.title}" class="text-4xl font-bold bg-transparent border-none focus:outline-none w-full placeholder-gray-300" placeholder="Untitled">
            </div>
            <div class="flex-1 overflow-y-auto px-lg pb-2xl" id="editor-container">
                <!-- Editor content injected here -->
            </div>
        </div>
    `;

    // Title update listener
    const titleInput = document.getElementById('item-title');
    titleInput.addEventListener('input', async (e) => {
        await updateItem(id, { title: e.target.value });
        // Update sidebar title without full re-render
        const sidebarItem = document.querySelector(`.item-link[data-id="${id}"] span:last-child`);
        if (sidebarItem) sidebarItem.textContent = e.target.value || 'Untitled';
    });

    // Delete listener
    document.getElementById('delete-item-btn').addEventListener('click', async () => {
        if (confirm('Are you sure you want to delete this page?')) {
            await deleteItem(id);
            renderDashboard(getCurrentData());
        }
    });

    const container = document.getElementById('editor-container');
    if (item.type === 'note') renderNoteEditor(item, container);
    else if (item.type === 'todo') renderTodoEditor(item, container);
    else if (item.type === 'map') renderMapEditor(item, container);
};

const renderNoteEditor = (item, container) => {
    container.innerHTML = `
        <textarea id="note-content" class="w-full h-full resize-none border-none focus:outline-none text-lg" placeholder="Type something...">${item.content || ''}</textarea>
    `;
    
    container.querySelector('textarea').addEventListener('input', async (e) => {
        await updateItem(item.id, { content: e.target.value });
    });
};

const renderTodoEditor = (item, container) => {
    const renderTodos = () => {
        const todos = item.content || [];
        container.innerHTML = `
            <div class="flex flex-col gap-sm">
                ${todos.map((todo, index) => `
                    <div class="flex items-center gap-sm group">
                        <input type="checkbox" ${todo.done ? 'checked' : ''} data-index="${index}" class="todo-check w-5 h-5 cursor-pointer">
                        <input type="text" value="${todo.text}" data-index="${index}" class="todo-text flex-1 border-none focus:outline-none ${todo.done ? 'line-through text-secondary' : ''}" placeholder="Todo item">
                        <button data-index="${index}" class="todo-delete opacity-0 group-hover:opacity-100 text-secondary hover:text-danger">×</button>
                    </div>
                `).join('')}
                <div class="flex items-center gap-sm text-secondary cursor-text" id="add-todo-row">
                    <span class="w-5 h-5 flex items-center justify-center">+</span>
                    <span>Add a todo</span>
                </div>
            </div>
        `;
        
        // Re-attach listeners
        container.querySelectorAll('.todo-check').forEach(el => {
            el.addEventListener('change', async (e) => {
                const idx = e.target.dataset.index;
                todos[idx].done = e.target.checked;
                await updateItem(item.id, { content: todos });
                renderTodos();
            });
        });

        container.querySelectorAll('.todo-text').forEach(el => {
            el.addEventListener('input', async (e) => {
                const idx = e.target.dataset.index;
                todos[idx].text = e.target.value;
                await updateItem(item.id, { content: todos });
            });
            // Handle Enter to add new
            el.addEventListener('keydown', async (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    todos.splice(Number(el.dataset.index) + 1, 0, { text: '', done: false });
                    await updateItem(item.id, { content: todos });
                    renderTodos();
                    // Focus new item
                    const inputs = container.querySelectorAll('.todo-text');
                    if (inputs[Number(el.dataset.index) + 1]) inputs[Number(el.dataset.index) + 1].focus();
                }
            });
        });

        container.querySelectorAll('.todo-delete').forEach(el => {
            el.addEventListener('click', async (e) => {
                const idx = e.target.dataset.index;
                todos.splice(idx, 1);
                await updateItem(item.id, { content: todos });
                renderTodos();
            });
        });

        document.getElementById('add-todo-row').addEventListener('click', async () => {
            todos.push({ text: '', done: false });
            await updateItem(item.id, { content: todos });
            renderTodos();
        });
    };
    
    renderTodos();
};

const renderMapEditor = (item, container) => {
    const renderMap = () => {
        const mapData = item.content || {}; // Object { key: value }
        const entries = Object.entries(mapData);
        
        container.innerHTML = `
            <div class="flex flex-col gap-sm">
                <div class="flex font-bold text-secondary border-b border-color pb-xs mb-sm">
                    <div class="flex-1">Key</div>
                    <div class="flex-1">Value</div>
                    <div class="w-8"></div>
                </div>
                ${entries.map(([key, value], index) => `
                    <div class="flex gap-sm items-center group">
                        <input type="text" value="${key}" data-old-key="${key}" class="map-key flex-1" placeholder="Key">
                        <input type="text" value="${value}" data-key="${key}" class="map-value flex-1" placeholder="Value">
                        <button data-key="${key}" class="map-delete w-8 text-center opacity-0 group-hover:opacity-100 text-secondary hover:text-danger">×</button>
                    </div>
                `).join('')}
                <button id="add-map-entry" class="mt-sm text-accent hover:underline text-left">+ Add Entry</button>
            </div>
        `;

        // Listeners
        container.querySelectorAll('.map-key').forEach(el => {
            el.addEventListener('change', async (e) => {
                const oldKey = e.target.dataset.oldKey;
                const newKey = e.target.value;
                if (oldKey === newKey) return;
                
                const val = mapData[oldKey];
                delete mapData[oldKey];
                mapData[newKey] = val;
                
                await updateItem(item.id, { content: mapData });
                renderMap();
            });
        });

        container.querySelectorAll('.map-value').forEach(el => {
            el.addEventListener('input', async (e) => {
                const key = e.target.dataset.key;
                mapData[key] = e.target.value;
                await updateItem(item.id, { content: mapData });
            });
        });

        container.querySelectorAll('.map-delete').forEach(el => {
            el.addEventListener('click', async (e) => {
                const key = e.target.dataset.key;
                delete mapData[key];
                await updateItem(item.id, { content: mapData });
                renderMap();
            });
        });

        document.getElementById('add-map-entry').addEventListener('click', async () => {
            let newKey = 'New Key';
            let counter = 1;
            while (mapData[newKey]) {
                newKey = `New Key ${counter++}`;
            }
            mapData[newKey] = '';
            await updateItem(item.id, { content: mapData });
            renderMap();
        });
    };

    renderMap();
};


const renderItemList = (items) => {
    if (items.length === 0) return '<div class="p-sm text-sm text-secondary">No pages yet</div>';
    return items.map(item => `
        <div class="item-link p-sm rounded hover:bg-hover cursor-pointer flex items-center gap-sm" data-id="${item.id}">
            <span>${getIconForType(item.type)}</span>
            <span class="truncate">${item.title || 'Untitled'}</span>
        </div>
    `).join('');
};

const getIconForType = (type) => {
    switch(type) {
        case 'note': return '📄';
        case 'todo': return '☑️';
        case 'map': return '🗺️';
        default: return '📄';
    }
};
