// simple helper
async function loadVMs(){
  const resp = await fetch('/api/vms');
  const list = await resp.json();
  const tbody = document.querySelector('#vm-table tbody');
  tbody.innerHTML = '';
  list.forEach(v=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${v.name}</td><td>${v.os_type}</td><td>${v.cpu}</td><td>${v.ram_mb}</td><td>${v.storage_mb}</td>
      <td class="${v.status==='running'?'status-running':'status-stopped'}">${v.status}</td>
      <td>${new Date(v.created_at).toLocaleString()}</td>
      <td>
        <div class="controls">
          <button class="btn small" onclick="location.href='details.html?id=${v.id}'">Details</button>
          <button class="btn small" onclick="startVM(${v.id})">Start</button>
          <button class="btn small" onclick="stopVM(${v.id})">Stop</button>
          <button class="btn small" onclick="deleteVM(${v.id})">Delete</button>
        </div>
      </td>`;
    tbody.appendChild(tr);
  });
}

async function startVM(id){
  await fetch('/api/vms/' + id + '/start', { method:'POST' });
  loadVMs();
}
async function stopVM(id){
  await fetch('/api/vms/' + id + '/stop', { method:'POST' });
  loadVMs();
}
async function deleteVM(id){
  if(!confirm('Delete VM?')) return;
  await fetch('/api/vms/' + id, { method:'DELETE' });
  loadVMs();
}
