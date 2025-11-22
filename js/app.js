import { initDB } from './storage.js';
import { initAuth } from './auth.js';
import { renderLogin, renderDashboard } from './ui.js';

document.addEventListener('DOMContentLoaded', async () => {
    try {
        await initDB();
        
        // Check if user is already "logged in" (in memory)
        // For this simple app, we'll just start at the login screen on refresh
        // unless we implement session storage persistence. 
        // Let's start with Login.
        renderLogin();
        
    } catch (error) {
        console.error("Failed to initialize app:", error);
        alert("Failed to initialize application storage. Please ensure you are using a modern browser.");
    }
});
