// Central API config for frontend. Edit `API_BASE` here to point to your deployed backend.
(function(){
    // Default to relative /api so Netlify _redirects can proxy to backend.
    // If you want to point directly to a backend, set the URL below, e.g.
    // window.API_BASE = 'https://api.example.com/api';
    window.API_BASE = window.API_BASE || '/api';
    // Expose as API_URL for legacy pages
    window.API_URL = window.API_BASE;
})();
