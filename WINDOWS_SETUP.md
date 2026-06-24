# Windows Setup Guide — NexMart

## Fix: "No module named flask" Error

This happens because Windows installed Flask for a different Python.
Run this fix:

### Option 1 — Use fix_windows.bat (Easiest)
```
Double-click: recommender/fix_windows.bat
```
Then start with:
```
Double-click: START_WINDOWS.bat
```

### Option 2 — Manual fix in PowerShell
```powershell
# In the recommender folder:
python -m pip install flask flask-cors scikit-learn pandas numpy scipy python-dotenv

# Then start Flask:
python -m flask run --port 5001 --app app.py
```

### Option 3 — Use py launcher
```powershell
py -3 -m pip install flask flask-cors scikit-learn pandas numpy scipy python-dotenv
py -3 app.py
```

---

## Quick Start (Windows)

### Step 1 — Install MySQL
Download from: https://dev.mysql.com/downloads/mysql/
- During setup, set root password (remember it!)
- Check "Start MySQL Server at System Startup"

### Step 2 — Setup Database
Open MySQL Command Line Client and run:
```sql
source G:\Desktop\nexmart-final\database\05_full_export.sql
```
OR in PowerShell:
```powershell
mysql -u root -p < database\05_full_export.sql
```

### Step 3 — Edit backend\.env
Open `backend\.env` in Notepad and change:
```
DB_PASSWORD=your_actual_mysql_password
```

### Step 4 — Install dependencies
Open PowerShell in the nexmart-final folder:
```powershell
cd frontend
npm install

cd ..\backend
npm install

cd ..\recommender
python -m pip install flask flask-cors scikit-learn pandas numpy scipy python-dotenv
cd ..
```

### Step 5 — Initialize database
```powershell
cd backend
node src\config\initDb.js
cd ..
```

### Step 6 — Start everything
```
Double-click: START_WINDOWS.bat
```
OR open 3 PowerShell windows:

**Window 1:**
```powershell
cd recommender
python app.py
```

**Window 2:**
```powershell
cd backend
npm run dev
```

**Window 3:**
```powershell
cd frontend
npm run dev
```

Open browser: http://localhost:5173

---

## Common Windows Errors

### "python is not recognized"
- Reinstall Python from https://python.org
- IMPORTANT: Check ✅ "Add Python to PATH" during installation
- Restart PowerShell after installing

### "npm is not recognized"
- Install Node.js from https://nodejs.org
- Restart PowerShell after installing

### "Access denied" for MySQL
- Open backend\.env and fix DB_PASSWORD
- Make sure MySQL service is running (check Task Manager > Services)

### Port already in use
```powershell
# Find and kill process on port 5173
netstat -ano | findstr :5173
taskkill /PID <the-number> /F

# Port 5000
netstat -ano | findstr :5000
taskkill /PID <the-number> /F
```

### Blank page / "Loading recommendations..."
- Make sure backend is running (http://localhost:5000/api/v1/health)
- If ML not running, products still load from backend directly
- Check browser Console (F12) for errors

---

## Test Everything Works
```powershell
# In nexmart-final folder (backend must be running):
node tests\test_all.js
```
