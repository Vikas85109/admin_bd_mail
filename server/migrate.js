import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function migrate() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true
  });

  console.log('Connected to MySQL.');

  // Create database
  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME || 'bdd_mail_admin'}\``);
  await connection.query(`USE \`${process.env.DB_NAME || 'bdd_mail_admin'}\``);
  console.log('Database ready.');

  // Create tables
  await connection.query(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(100) NOT NULL UNIQUE,
      email VARCHAR(255) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      is_active BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS servers (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      imap_host VARCHAR(255) NOT NULL,
      smtp_host VARCHAR(255) NOT NULL,
      imap_port INT DEFAULT 993,
      smtp_port INT DEFAULT 465,
      security_type ENUM('SSL', 'TLS', 'NONE') DEFAULT 'SSL',
      username VARCHAR(255) NOT NULL,
      password TEXT NOT NULL,
      is_active BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS domains (
      id INT AUTO_INCREMENT PRIMARY KEY,
      server_id INT NOT NULL,
      domain_name VARCHAR(255) NOT NULL UNIQUE,
      is_active BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (server_id) REFERENCES servers(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS email_accounts (
      id INT AUTO_INCREMENT PRIMARY KEY,
      domain_id INT NOT NULL,
      email_address VARCHAR(255) NOT NULL UNIQUE,
      display_name VARCHAR(100),
      password TEXT NOT NULL,
      quota_mb INT DEFAULT 500,
      is_active BOOLEAN DEFAULT TRUE,
      last_synced_at TIMESTAMP NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (domain_id) REFERENCES domains(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS emails (
      id INT AUTO_INCREMENT PRIMARY KEY,
      account_id INT NOT NULL,
      message_uid VARCHAR(255) NOT NULL,
      folder VARCHAR(100) DEFAULT 'INBOX',
      from_address VARCHAR(255),
      from_name VARCHAR(255),
      to_address TEXT,
      cc_address TEXT,
      subject VARCHAR(500),
      body_text LONGTEXT,
      body_html LONGTEXT,
      received_at TIMESTAMP NULL,
      is_read BOOLEAN DEFAULT FALSE,
      is_starred BOOLEAN DEFAULT FALSE,
      has_attachments BOOLEAN DEFAULT FALSE,
      raw_headers TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY unique_msg (account_id, message_uid, folder),
      FOREIGN KEY (account_id) REFERENCES email_accounts(id) ON DELETE CASCADE,
      INDEX idx_account_folder (account_id, folder),
      INDEX idx_received (received_at)
    );

    CREATE TABLE IF NOT EXISTS email_attachments (
      id INT AUTO_INCREMENT PRIMARY KEY,
      email_id INT NOT NULL,
      filename VARCHAR(255),
      mime_type VARCHAR(100),
      size_bytes INT,
      storage_path VARCHAR(500),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (email_id) REFERENCES emails(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS email_sync_logs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      account_id INT NOT NULL,
      status ENUM('started', 'success', 'failed') NOT NULL,
      emails_fetched INT DEFAULT 0,
      error_message TEXT NULL,
      started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      finished_at TIMESTAMP NULL,
      FOREIGN KEY (account_id) REFERENCES email_accounts(id) ON DELETE CASCADE,
      INDEX idx_account_status (account_id, status)
    );
  `);

  console.log('All tables created.');

  // Create default admin user (password: admin123)
  const bcryptModule = await import('bcryptjs');
  const bcrypt = bcryptModule.default || bcryptModule;
  const hashedPassword = await bcrypt.hash('admin123', 10);

  await connection.query(`
    INSERT IGNORE INTO admin_users (username, email, password)
    VALUES ('admin', 'admin@bddmail.com', ?)
  `, [hashedPassword]);

  console.log('Default admin user created (username: admin, password: admin123)');
  console.log('Migration completed successfully!');

  await connection.end();
}

migrate().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});
