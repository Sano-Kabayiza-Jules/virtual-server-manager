// frontend/public/js/app.js

document.addEventListener("DOMContentLoaded", () => {
  console.log("VSM Dashboard loaded");
  loadVMs();
  
  // Add event listeners for any global buttons
  document.getElementById('refresh-btn')?.addEventListener('click', loadVMs);
});

/**
 * Load all VMs and render table
 */
async function loadVMs() {
  try {
    const resp = await fetch("/api/vms");
    if (!resp.ok) {
      throw new Error(`HTTP error! status: ${resp.status}`);
    }
    const vms = await resp.json();

    const tbody = document.querySelector("#vm-table tbody");
    if (!tbody) {
      console.error("Table body not found");
      return;
    }
    
    tbody.innerHTML = "";

    vms.forEach(vm => {
      const tr = document.createElement("tr");

      tr.innerHTML = `
        <td>${vm.name}</td>
        <td>${vm.os_type}</td>
        <td>${vm.cpu}</td>
        <td>${vm.ram_mb} MB</td>
        <td>${vm.storage_mb} MB</td>
        <td id="status-${vm.id}" class="${
          vm.status === "running" ? "status-running" : "status-stopped"
        }">
          ${vm.status}
        </td>
        <td>${new Date(vm.created_at).toLocaleString()}</td>
        <td>
          <div class="controls">
            <button class="btn small" onclick="goToDetails(${vm.id})">Details</button>
            <button class="btn small" onclick="startVM(${vm.id})" ${vm.status === 'running' ? 'disabled' : ''}>Start</button>
            <button class="btn small" onclick="stopVM(${vm.id})" ${vm.status === 'stopped' ? 'disabled' : ''}>Stop</button>
            <button class="btn small danger" onclick="deleteVM(${vm.id})">Delete</button>
          </div>
        </td>
      `;

      tbody.appendChild(tr);
    });

    updateStatuses();
  } catch (error) {
    console.error("Error loading VMs:", error);
    showNotification("Error loading VMs: " + error.message, "error");
  }
}

/**
 * Update VM status dynamically
 */
function updateStatuses() {
  fetch(`/api/vms`)
    .then(res => {
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      return res.json();
    })
    .then(vms => {
      vms.forEach(vm => {
        const statusEl = document.getElementById("status-" + vm.id);
        if (!statusEl) return;

        statusEl.innerText = vm.status;
        statusEl.className =
          vm.status === "running" ? "status-running" : "status-stopped";
          
        // Update button states
        const row = statusEl.closest('tr');
        if (row) {
          const startBtn = row.querySelector('button[onclick^="startVM"]');
          const stopBtn = row.querySelector('button[onclick^="stopVM"]');
          
          if (startBtn) startBtn.disabled = vm.status === 'running';
          if (stopBtn) stopBtn.disabled = vm.status === 'stopped';
        }
      });
    })
    .catch(error => {
      console.error("Error updating statuses:", error);
    });
}

/**
 * Start VM
 */
async function startVM(id) {
  try {
    showNotification("Starting VM...", "info");
    const response = await fetch(`/api/vms/${id}/start`, { 
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      }
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to start VM");
    }
    
    const result = await response.json();
    showNotification(result.message || "VM started successfully", "success");
    loadVMs();
  } catch (error) {
    console.error("Error starting VM:", error);
    showNotification("Error starting VM: " + error.message, "error");
  }
}

/**
 * Stop VM
 */
async function stopVM(id) {
  try {
    showNotification("Stopping VM...", "info");
    const response = await fetch(`/api/vms/${id}/stop`, { 
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      }
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to stop VM");
    }
    
    const result = await response.json();
    showNotification(result.message || "VM stopped successfully", "success");
    loadVMs();
  } catch (error) {
    console.error("Error stopping VM:", error);
    showNotification("Error stopping VM: " + error.message, "error");
  }
}

/**
 * Delete VM
 */
async function deleteVM(id) {
  if (!confirm("Are you sure you want to delete this VM? This action cannot be undone.")) {
    return;
  }
  
  try {
    showNotification("Deleting VM...", "info");
    const response = await fetch(`/api/vms/${id}`, { 
      method: "DELETE",
      headers: {
        "Content-Type": "application/json"
      }
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to delete VM");
    }
    
    const result = await response.json();
    showNotification(result.message || "VM deleted successfully", "success");
    loadVMs();
  } catch (error) {
    console.error("Error deleting VM:", error);
    showNotification("Error deleting VM: " + error.message, "error");
  }
}

/**
 * Go to details page
 */
function goToDetails(id) {
  window.location.href = `details.html?id=${id}`;
}

/**
 * Show notification
 */
function showNotification(message, type = "info") {
  // Create notification element
  const notification = document.createElement("div");
  notification.className = `notification notification-${type}`;
  notification.textContent = message;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 12px 20px;
    border-radius: 8px;
    color: white;
    z-index: 1000;
    animation: slideIn 0.3s ease;
    ${type === 'success' ? 'background: #10b981;' : ''}
    ${type === 'error' ? 'background: #ef4444;' : ''}
    ${type === 'info' ? 'background: #3b82f6;' : ''}
  `;
  
  document.body.appendChild(notification);
  
  // Remove after 3 seconds
  setTimeout(() => {
    notification.style.animation = "slideOut 0.3s ease";
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// Add CSS for notifications
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from { transform: translateX(100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
  
  @keyframes slideOut {
    from { transform: translateX(0); opacity: 1; }
    to { transform: translateX(100%); opacity: 0; }
  }
  
  .btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;
document.head.appendChild(style);