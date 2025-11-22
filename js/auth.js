import { getUserData, saveUserData } from './storage.js';
import { renderDashboard } from './ui.js';

let currentUser = null;
let currentData = null;

export const initAuth = () => {
    // Any auth init logic if needed
};

export const login = async (username, password) => {
    const userId = btoa(`${username}:${password}`); // Simple base64 encoding for "hashing"
    currentUser = userId;
    
    let data = await getUserData(userId);
    
    if (!data) {
        // New user, initialize default data
        data = {
            username: username,
            items: [], // Array of { id, type, title, content, ... }
            settings: {
                theme: 'light'
            }
        };
        await saveUserData(userId, data);
    }
    
    currentData = data;
    renderDashboard(data);
    return data;
};

export const logout = () => {
    currentUser = null;
    currentData = null;
    // renderLogin() will be called by the UI handler
};

export const getCurrentUser = () => currentUser;
export const getCurrentData = () => currentData;

export const updateCurrentData = async (newData) => {
    if (!currentUser) return;
    currentData = newData;
    await saveUserData(currentUser, newData);
};

export const createItem = async (type, title) => {
    if (!currentData) return;
    const newItem = {
        id: Date.now().toString(),
        type: type,
        title: title,
        content: type === 'todo' ? [] : (type === 'map' ? {} : ''),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    currentData.items.push(newItem);
    await updateCurrentData(currentData);
    return newItem;
};

export const updateItem = async (itemId, updates) => {
    if (!currentData) return;
    const itemIndex = currentData.items.findIndex(i => i.id === itemId);
    if (itemIndex === -1) return;
    
    currentData.items[itemIndex] = { ...currentData.items[itemIndex], ...updates, updatedAt: new Date().toISOString() };
    await updateCurrentData(currentData);
    return currentData.items[itemIndex];
};

export const deleteItem = async (itemId) => {
    if (!currentData) return;
    currentData.items = currentData.items.filter(i => i.id !== itemId);
    await updateCurrentData(currentData);
};

