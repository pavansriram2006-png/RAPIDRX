# MySQL Setup Guide for RapidRx

## Installation

### Windows

1. Download MySQL Community Server from [MySQL Downloads](https://dev.mysql.com/downloads/mysql/)
2. Run the installer and follow the setup wizard
3. During installation:
   - Choose "Developer Default" or "Server only"
   - Set root password (remember this!)
   - Configure MySQL Server as a Windows Service
   - Use default port 3306

4. Verify installation:
```bash
mysql --version
```

### Linux (Ubuntu/Debian)

```bash
sudo apt update
sudo apt install mysql-server
sudo mysql_secure_installation
```

### macOS

```bash
brew install mysql
brew services start mysql
mysql_secure_installation
```

## Database Configuration

### 1. Create Database

```bash
# Login to MySQL
mysql -u root -p

# Create database
CREATE DATABASE rapidrx CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

# Create a dedicated user (recommended)
CREATE USER 'rapidrx_user'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON rapidrx.* TO 'rapidrx_user'@'localhost';
FLUSH PRIVILEGES;

# Exit MySQL
EXIT;
```

### 2. Run Schema

```bash
# From the RapidRx project root directory
mysql -u root -p rapidrx < database/schema.sql

# Or with dedicated user
mysql -u rapidrx_user -p rapidrx < database/schema.sql
```

### 3. Load Sample Data (Optional)

```bash
mysql -u root -p rapidrx < database/sample_data.sql
```

## Backend Configuration

Update your `backend/.env` file:

```env
# For root user
DATABASE_URL=mysql+pymysql://root:your_password@localhost:3306/rapidrx

# For dedicated user (recommended)
DATABASE_URL=mysql+pymysql://rapidrx_user:your_password@localhost:3306/rapidrx

SECRET_KEY=your-secret-key-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

## Verification

### Check Database Connection

```bash
# Login to MySQL
mysql -u root -p rapidrx

# List all tables
SHOW TABLES;

# Should show:
# +-------------------+
# | Tables_in_rapidrx |
# +-------------------+
# | inventory         |
# | medicines         |
# | order_items       |
# | orders            |
# | pharmacies        |
# | users             |
# +-------------------+

# Check sample data
SELECT COUNT(*) FROM users;
SELECT COUNT(*) FROM medicines;

EXIT;
```

### Test Backend Connection

```bash
cd backend
python -c "from database import engine; print('Connection successful!' if engine.connect() else 'Connection failed')"
```

## Common Issues

### Issue: "Access denied for user"
**Solution**: Check your username and password in the DATABASE_URL

### Issue: "Can't connect to MySQL server"
**Solution**: 
- Ensure MySQL service is running: `systemctl status mysql` (Linux) or check Services (Windows)
- Check if port 3306 is open: `netstat -an | grep 3306`

### Issue: "Unknown database 'rapidrx'"
**Solution**: Create the database first using the CREATE DATABASE command

### Issue: "cryptography module not found"
**Solution**: Install it separately:
```bash
pip install cryptography
```

## MySQL Workbench (Optional)

For a GUI interface, you can use MySQL Workbench:
- Download from: https://dev.mysql.com/downloads/workbench/
- Connect using your root or user credentials
- Browse and manage the database visually

## Performance Tips

1. **Enable Query Cache** (for reads):
```sql
SET GLOBAL query_cache_type = 1;
SET GLOBAL query_cache_size = 67108864; -- 64MB
```

2. **Optimize for InnoDB**:
```sql
SET GLOBAL innodb_buffer_pool_size = 268435456; -- 256MB
```

3. **Regular Maintenance**:
```sql
OPTIMIZE TABLE users;
OPTIMIZE TABLE pharmacies;
OPTIMIZE TABLE medicines;
OPTIMIZE TABLE inventory;
OPTIMIZE TABLE orders;
```

## Backup & Restore

### Backup
```bash
mysqldump -u root -p rapidrx > rapidrx_backup.sql
```

### Restore
```bash
mysql -u root -p rapidrx < rapidrx_backup.sql
```
