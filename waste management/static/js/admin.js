document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
        window.location.href = '/login';
        return;
    }
    loadAdminComplaints();
});

async function loadAdminComplaints() {
    try {
        const res = await fetch('/api/complaints');
        const complaints = await res.json();
        
        const tbody = document.getElementById('adminTableBody');
        tbody.innerHTML = '';
        
        complaints.forEach(c => {
            const tr = document.createElement('tr');
            
            const imgContent = c.image_path 
                ? `<img src="${c.image_path}" class="thumbnail" onclick="window.open('${c.image_path}', '_blank')" title="Click to view full image">` 
                : `<span style="color:var(--text-muted); font-size:0.875rem;">No Image</span>`;

            tr.innerHTML = `
                <td><strong>#${c.id}</strong></td>
                <td style="text-align:center;">${imgContent}</td>
                <td>${new Date(c.date).toLocaleString()}</td>
                <td>${c.location}</td>
                <td style="max-width:300px;">${c.description}</td>
                <td><span class="status-badge status-${c.status.toLowerCase()}">${c.status}</span></td>
                <td>
                    <select onchange="updateStatus(${c.id}, this.value)" style="width: auto; padding: 0.25rem 0.5rem; font-weight:600; cursor:pointer;">
                        <option value="Pending" ${c.status === 'Pending' ? 'selected' : ''}>Pending</option>
                        <option value="Resolved" ${c.status === 'Resolved' ? 'selected' : ''}>Resolved</option>
                    </select>
                    <button onclick="deleteComplaint(${c.id})" class="btn btn-primary shadow-sm" style="background-color: var(--danger); padding:0.25rem 0.6rem; margin-left:0.5rem; font-size: 0.8rem;">Delete</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (err) {
        console.error(err);
    }
}

async function updateStatus(id, newStatus) {
    try {
        const res = await fetch(`/api/admin/complaints/${id}/status`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({status: newStatus})
        });
        
        if (res.ok) {
            loadAdminComplaints();
        } else {
            alert('Failed to update status');
        }
    } catch(err) {
        console.error(err);
    }
}

async function deleteComplaint(id) {
    if(!confirm("Are you sure you want to delete this complaint? This cannot be undone.")) return;
    
    try {
        const res = await fetch(`/api/admin/complaints/${id}`, {
            method: 'DELETE',
        });
        
        if (res.ok) {
            loadAdminComplaints();
        } else {
            alert('Failed to delete complaint');
        }
    } catch(err) {
        console.error(err);
    }
}

function logout() {
    localStorage.removeItem('adminToken');
    window.location.href = '/login';
}
