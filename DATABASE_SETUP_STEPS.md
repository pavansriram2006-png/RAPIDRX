# Database Connection Setup Steps

## Current Status:
✓ MySQL 8.0.45 is installed
✓ MySQL80 service is running
⚠ Need to configure database connection

## Steps to Connect Backend to Database:

### Step 1: Create the Database

**Option A - With MySQL root password:**
```powershell
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS rapidrx CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

**Option B - Using MySQL Workbench:**
1. Open MySQL Workbench
2. Connect to Local Instance
3. Run: `CREATE DATABASE IF NOT EXISTS rapidrx CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`

### Step 2: Update Backend Configuration

Edit `backend/.env` file with your MySQL credentials:

```env
# Replace 'username' and 'password' with your MySQL credentials
DATABASE_URL=mysql+pymysql://root:YOUR_MYSQL_PASSWORD@localhost:3306/rapidrx
SECRET_KEY=your-secret-key-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

**Example:**
```env
DATABASE_URL=mysql+pymysql://root:MyPassword123@localhost:3306/rapidrx
```

### Step 3: Install Python Dependencies

```powershell
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
```

### Step 4: Run Database Schema

```powershell
# After creating database, run schema
mysql -u root -p rapidrx < ..\database\schema.sql

# (Optional) Load sample data
mysql -u root -p rapidrx < ..\database\sample_data.sql
```

### Step 5: Test Database Connection

```powershell
# From project root
.\test_database.bat

# Or from backend directory
cd backend
python test_db_connection.py
```

## Quick Test Commands:

### Test MySQL Connection:
```powershell
mysql -u root -p -e "SELECT VERSION();"
```

### List Databases:
```powershell
mysql -u root -p -e "SHOW DATABASES;"
```

### Check if rapidrx database exists:
```powershell
mysql -u root -p -e "SHOW DATABASES LIKE 'rapidrx';"
```

### View tables in rapidrx:
```powershell
mysql -u root -p rapidrx -e "SHOW TABLES;"
```

## If You Don't Know MySQL Root Password:

1. **Find it in MySQL installation files** (check installation notes)
2. **Reset MySQL root password:**
   - Stop MySQL service: `net stop mysql80`
   - Follow MySQL password reset guide: https://dev.mysql.com/doc/refman/8.0/en/resetting-permissions.html
3. **Create a new MySQL user:**
   ```sql
   CREATE USER 'rapidrx_user'@'localhost' IDENTIFIED BY 'your_password';
   GRANT ALL PRIVILEGES ON rapidrx.* TO 'rapidrx_user'@'localhost';
   FLUSH PRIVILEGES;
   ```

## Troubleshooting:

### Error: "Access denied for user 'root'@'localhost'"
- You need the MySQL root password
- Or create a new user with appropriate permissions

### Error: "Unknown database 'rapidrx'"
- Run: `mysql -u root -p -e "CREATE DATABASE rapidrx;"`

### Error: "Can't connect to MySQL server"
- Start MySQL service: `net start mysql80`

### Error: "ModuleNotFoundError: No module named 'pymysql'"
- Install dependencies: `pip install -r requirements.txt`

## Next Steps After Connection:

1. ✓ Database connected
2. Run backend: `python main.py`
3. Access API docs: http://localhost:8000/docs
4. Start frontend: `cd ..\frontend && npm install && npm run dev`
5. Access app: http://localhost:3000
