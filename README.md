# Virtual Server Manager (VSM)

A web-based management interface for VirtualBox virtual machines. Create, manage, and monitor your virtual servers from a modern web dashboard.

## 🖥️ Project Overview

Virtual Server Manager (VSM) is a full-stack web application that allows you to manage VirtualBox virtual machines through a user-friendly web interface. It provides features for creating, starting, stopping, cloning, and monitoring VMs, as well as managing services and users within those VMs.

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

1. **VirtualBox 6.0 or higher** - [Download VirtualBox](https://www.virtualbox.org/)
2. **Node.js 14 or higher** - [Download Node.js](https://nodejs.org/)
3. **PostgreSQL 12 or higher** - [Download PostgreSQL](https://www.postgresql.org/)
4. **VirtualBox Extension Pack** (for additional features)
5. **ISO Files** for Ubuntu and Kali Linux (placed in `D:\apps\Linux ISO\` on Windows)

## 🚀 Quick Start

### 1. Database Setup

First, set up your PostgreSQL database:

```sql
-- Login to PostgreSQL as admin
sudo -u postgres psql

-- Create database
CREATE DATABASE vsm;

-- Create user (use a strong password)
CREATE USER postgres WITH PASSWORD 'postgres';

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE vsm TO vsm_admin;

-- Connect to database and run the initialization script
\c vsm
\i backend/migrations/init.sql
```

### 2. Configure Database Connection

Edit `backend/db.js` to match your PostgreSQL setup:

```javascript
// Update these lines in db.js
const pool = new Pool({
  user: 'postgres',           // Your PostgreSQL username
  host: 'localhost',
  database: 'vsm',             // Database name
  password: 'postgres', // Your PostgreSQL password
  port: 5432,
});
```

### 3. Install Dependencies

```bash
# Navigate to backend directory
cd backend

# Install Node.js dependencies
npm install
```

### 4. Prepare Scripts (Linux/Mac only)

If you're on Linux or Mac, make the scripts executable:

```bash
chmod +x backend/scripts/*.sh
```

### 5. Start the Application

```bash
# From the backend directory
node server.js
```

The application will start on `http://localhost:3000`

## 📁 Project Structure

```
vsm/
├── backend/                    # Backend server
│   ├── package.json           # Node.js dependencies
│   ├── server.js              # Main Express server
│   ├── db.js                  # PostgreSQL database connection
│   ├── migrations/
│   │   └── init.sql           # Database schema
│   ├── scripts/               # VirtualBox automation scripts
│   │   ├── create_vm.sh       # Linux: Create VM
│   │   ├── create_vm.ps1      # Windows: Create VM
│   │   ├── destroy_vm.sh      # Linux: Delete VM
│   │   ├── destroy_vm.ps1     # Windows: Delete VM
│   │   ├── start_vm.sh        # Linux: Start VM
│   │   ├── start_vm.ps1       # Windows: Start VM
│   │   ├── stop_vm.sh         # Linux: Stop VM
│   │   ├── stop_vm.ps1        # Windows: Stop VM
│   │   ├── clone_vm.sh        # Linux: Clone VM
│   │   ├── clone_vm.ps1       # Windows: Clone VM
│   │   ├── snapshot.sh        # Linux: Manage snapshots
│   │   ├── snapshot.ps1       # Windows: Manage snapshots
│   │   ├── install_service.sh # Linux: Install services
│   │   ├── install_service.ps1# Windows: Install services
│   │   ├── manage_users.sh    # Linux: Manage users
│   │   └── manage_users.ps1   # Windows: Manage users
│   └── utils/
│       └── vbox.js            # VirtualBox API wrapper
├── frontend/                  # Frontend files
│   └── public/
│       ├── index.html         # Main dashboard
│       ├── create.html        # VM creation page
│       ├── details.html       # VM details page
│       ├── css/
│       │   └── style.css      # Stylesheet
│       └── js/
│           └── app.js         # Frontend JavaScript
└── README.md                  # This documentation
```

## 🎮 Features

### Virtual Machine Management
- **Create VMs**: Set up Ubuntu or Kali Linux VMs with custom resources
- **Start/Stop**: Control VM power states
- **Delete**: Remove VMs completely
- **Clone**: Create exact copies of existing VMs
- **Monitor**: Real-time CPU and RAM usage tracking

### Service Management
- **Nginx**: Web server installation
- **Docker**: Container platform
- **MySQL**: Database server
- One-click installation for pre-configured services

### User Management
- Create system users with sudo privileges
- Default password: `123` (change in production)
- User management per VM

### Snapshots
- Create VM snapshots for backup
- Restore previous states
- Snapshot management interface

## 🔧 Configuration

### ISO File Paths
Update the ISO paths in `frontend/public/create.html`:

```html
<!-- Update these paths to match your system -->
<option value="D:\\apps\\Linux ISO\\ubuntu-24.04.3-desktop-amd64.iso">
  Ubuntu 24.04 ISO
</option>
<option value="D:\\apps\\Linux ISO\\kali-linux-2025.2-installer-amd64.iso">
  Kali Linux ISO
</option>
```

### VirtualBox Settings
The application assumes VirtualBox is installed and `VBoxManage` is in your system PATH.

## Troubleshooting

### Common Issues

1. **"VBoxManage is not recognized"**
   - Ensure VirtualBox is installed
   - Add VirtualBox installation directory to PATH
   - Windows: Usually `C:\Program Files\Oracle\VirtualBox\`

2. **Database Connection Failed**
   - Verify PostgreSQL is running
   - Check credentials in `db.js`
   - Ensure database and user exist

3. **VM Creation Fails**
   - Check ISO file paths are correct
   - Ensure sufficient disk space
   - Verify VirtualBox permissions

4. **Clone Not Working**
   - **Important**: Power off the source VM before cloning
   - Ensure sufficient disk space
   - Check VirtualBox version compatibility

5. **Services Not Installing**
   - VM must be running
   - Guest Additions should be installed
   - Network connectivity required for package downloads

### Checking VirtualBox Status

```bash
# List all VMs
VBoxManage list vms

# Check if VirtualBox is accessible
VBoxManage --version
```

##  API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/vms` | Get all VMs |
| GET | `/api/vms/:id` | Get specific VM |
| POST | `/api/vms` | Create new VM |
| POST | `/api/vms/:id/start` | Start VM |
| POST | `/api/vms/:id/stop` | Stop VM |
| DELETE | `/api/vms/:id` | Delete VM |
| POST | `/api/vms/:id/clone` | Clone VM |
| POST | `/api/vms/:id/snapshot` | Create snapshot |
| POST | `/api/vms/:id/install-service` | Install service |
| POST | `/api/vms/:id/create-user` | Create user |
| GET | `/api/vms/:id/metrics` | Get VM metrics |
| GET | `/api/activity-log` | Get system activity |

##  Important Notes

### Security Considerations
1. **Default Password**: All created users have password `123` - change this in production
2. **Database Credentials**: Use strong passwords for PostgreSQL
3. **Network**: VMs use NAT networking by default
4. **File Permissions**: Scripts should have appropriate permissions

### Performance Tips
1. **VM Resources**: Allocate resources based on host capabilities
2. **Disk Space**: Ensure sufficient space for VMs and clones
3. **Snapshots**: Regular snapshots can help with recovery

### Platform Notes
- **Windows**: Uses PowerShell scripts (`*.ps1`)
- **Linux/Mac**: Uses Bash scripts (`*.sh`)
- Cross-platform compatibility built in

##  Support

For issues or questions:
1. Check the troubleshooting section above
2. Verify all prerequisites are installed
3. Ensure file paths are correct for your system
4. Check console logs for specific error messages

##  Development Notes

This project was built from scratch with:
- **Backend**: Node.js + Express + PostgreSQL
- **Frontend**: Vanilla HTML/CSS/JavaScript
- **Virtualization**: Oracle VirtualBox
- **Automation**: Shell/PowerShell scripts

##  Quick Setup Checklist

- [ ] Install VirtualBox 6.0+
- [ ] Install Node.js 14+
- [ ] Install PostgreSQL 12+
- [ ] Create PostgreSQL database and user
- [ ] Update database credentials in `db.js`
- [ ] Install Node dependencies (`npm install`)
- [ ] Download Ubuntu/Kali ISO files
- [ ] Update ISO paths in `create.html`
- [ ] Make scripts executable (Linux/Mac)
- [ ] Start server (`node server.js`)
- [ ] Access dashboard at `http://localhost:3000`

---

**Created from scratch** - A complete VirtualBox management solution with web interface.

*Note: For production use, implement proper security measures including SSL/TLS, strong passwords, and firewall configuration.*