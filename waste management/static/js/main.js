let map;
let marker;
let allMarkers = [];

// Garbage Logo Icon
const garbageIconUrl = "https://cdn-icons-png.flaticon.com/512/3299/3299935.png";
const garbageIcon = new L.Icon({
    iconUrl: garbageIconUrl,
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -40],
    className: 'garbage-marker'
});

document.addEventListener('DOMContentLoaded', () => {
    // Initialize map defaulting to Kanjirappally, Kerala
    // Latitude: 9.5540, Longitude: 76.7870
    map = L.map('map').setView([9.5540, 76.7870], 14); 

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    // Filter to try and get user location
    if (navigator.geolocation) {
        // Keeping it optional, defaulting to Kanjirappally above
        navigator.geolocation.getCurrentPosition(pos => {
            // Uncomment to auto-center to real user location
            // const { latitude, longitude } = pos.coords;
            // map.setView([latitude, longitude], 14);
        }, () => {}, {timeout: 5000});
    }

    // Map click event
    map.on('click', function(e) {
        if (marker) {
            map.removeLayer(marker);
        }
        // Use custom garbage logo ping
        marker = L.marker(e.latlng, {icon: garbageIcon}).addTo(map);
        document.getElementById('latitude').value = e.latlng.lat;
        document.getElementById('longitude').value = e.latlng.lng;
        document.getElementById('selectedCoords').innerHTML = `<strong>Selected Lat:</strong> ${e.latlng.lat.toFixed(4)}, <strong>Lng:</strong> ${e.latlng.lng.toFixed(4)}`;
    });

    loadComplaints();

    // Form submission natively with FormData for image uploads
    document.getElementById('complaintForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const lat = document.getElementById('latitude').value;
        const lng = document.getElementById('longitude').value;
        
        if (!lat || !lng) {
            alert("Please click on the map to select the exact location.");
            return;
        }

        const submitBtn = document.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.innerText = "Reporting...";

        const formData = new FormData(e.target);

        try {
            const res = await fetch('/api/complaints', {
                method: 'POST',
                body: formData
            });

            if (res.ok) {
                document.getElementById('complaintForm').reset();
                document.getElementById('selectedCoords').innerText = "No location selected";
                document.getElementById('latitude').value = '';
                document.getElementById('longitude').value = '';
                if (marker) map.removeLayer(marker);
                marker = null;
                
                // Show success
                const msg = document.getElementById('formMessage');
                msg.innerText = "Complaint submitted successfully!";
                msg.style.color = "var(--primary-color)";
                setTimeout(() => msg.innerText = '', 3000);

                loadComplaints(); // Reload list and map markers
            } else {
                alert("Failed to create complaint.");
            }
        } catch (err) {
            console.error(err);
            alert("An error occurred.");
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerText = "Report Issue";
        }
    });
});

async function loadComplaints() {
    try {
        const res = await fetch('/api/complaints');
        const complaints = await res.json();
        
        const listEl = document.getElementById('publicComplaintList');
        listEl.innerHTML = '';
        
        // Clear old markers
        allMarkers.forEach(m => map.removeLayer(m));
        allMarkers = [];

        complaints.forEach(c => {
            // Add to list
            const div = document.createElement('div');
            div.className = 'complaint-item';
            
            let imageHtml = '';
            if (c.image_path) {
                imageHtml = `<img src="${c.image_path}" class="thumbnail-large" alt="Garbage Image" />`;
            }

            div.innerHTML = `
                <div class="complaint-header">
                    <strong>${new Date(c.date).toLocaleDateString()}</strong>
                    <span class="status-badge status-${c.status.toLowerCase()}">${c.status}</span>
                </div>
                ${imageHtml}
                <div class="complaint-desc">${c.description}</div>
                <div class="complaint-loc">📍 ${c.location}</div>
            `;
            listEl.appendChild(div);

            // Add marker to map
            const customIconOptions = {
                iconUrl: garbageIconUrl,
                iconSize: [36, 36],
                iconAnchor: [18, 36],
                popupAnchor: [0, -36]
            };
            
            // Tweak icon look depending on resolution status
            if(c.status === 'Resolved') {
                // Dim or change the generic icon if we can
                customIconOptions.className = 'grayscale';
            }
            
            const markerIcon = new L.Icon(customIconOptions);

            const m = L.marker([c.latitude, c.longitude], {icon: markerIcon}).addTo(map);
            m.bindPopup(`
                <div style="font-family: 'Inter', sans-serif; min-width: 150px;">
                    <div style="margin-bottom: 8px;"><strong>Status:</strong> <span class="status-badge status-${c.status.toLowerCase()}">${c.status}</span></div>
                    ${c.image_path ? `<img src="${c.image_path}" style="width:100%; max-height:100px; object-fit:cover; border-radius:4px; margin-bottom:5px;" />` : ''}
                    <div style="margin-bottom: 5px;"><strong>Location:</strong> ${c.location}</div>
                    <div><strong>Issue:</strong> ${c.description}</div>
                </div>
            `);
            allMarkers.push(m);
        });
    } catch (err) {
        console.error(err);
    }
}
