// Dynamic Game URL Loader
async function loadDynamicGameUrl() {
    try {
        const baseUrl = window.location.origin;
        const apiUrl = baseUrl + '/wp-json/dynamic-theme/v1/game-url';

        const response = await fetch(apiUrl);
        if (response.ok) {
            const data = await response.json();
            if (data.iframe_url && data.iframe_url.trim() !== '') {
                document.getElementById('game-iframe').src = data.iframe_url;
            }
        } else {
            console.log('Using fallback iframe URL');
        }
    } catch (error) {
        console.log('Using fallback iframe URL due to error:', error);
    }
}

document.addEventListener('DOMContentLoaded', loadDynamicGameUrl);