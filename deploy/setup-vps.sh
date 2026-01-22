#!/bin/bash

# Nexpert.app VPS Setup Script
# For Ubuntu 22.04 LTS on Hetzner, DigitalOcean, Vultr, or Linode

set -e

echo "=== Nexpert.app VPS Setup ==="
echo ""

# Update system
echo "Updating system packages..."
sudo apt update && sudo apt upgrade -y

# Install required packages
echo "Installing required packages..."
sudo apt install -y \
    nginx \
    postgresql \
    redis-server \
    nodejs \
    npm \
    certbot \
    python3-certbot-nginx \
    ufw \
    git \
    curl

# Install Node.js 20 LTS
echo "Installing Node.js 20 LTS..."
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2
echo "Installing PM2..."
sudo npm install -g pm2

# Configure PostgreSQL
echo "Configuring PostgreSQL..."
sudo -u postgres psql -c "CREATE USER nexpert WITH PASSWORD 'CHANGE_THIS_PASSWORD';"
sudo -u postgres psql -c "CREATE DATABASE nexpert_db OWNER nexpert;"
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE nexpert_db TO nexpert;"

# Configure Redis
echo "Configuring Redis..."
sudo systemctl enable redis-server
sudo systemctl start redis-server

# Configure UFW firewall
echo "Configuring firewall..."
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw allow 'Nginx Full'
sudo ufw --force enable

# Create app directory
echo "Creating application directory..."
sudo mkdir -p /var/www/nexpert
sudo chown -R $USER:$USER /var/www/nexpert

# Create Nginx config
echo "Creating Nginx configuration..."
sudo tee /etc/nginx/sites-available/nexpert > /dev/null <<'EOF'
server {
    listen 80;
    server_name nexpert.app www.nexpert.app;

    # Frontend
    location / {
        root /var/www/nexpert/frontend/dist;
        try_files $uri $uri/ /index.html;

        # Cache static assets
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }

    # API proxy
    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Stripe webhooks (raw body required)
    location /api/subscriptions/webhook {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
EOF

# Enable site
sudo ln -sf /etc/nginx/sites-available/nexpert /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx

echo ""
echo "=== Setup Complete ==="
echo ""
echo "Next steps:"
echo "1. Clone your repository to /var/www/nexpert"
echo "2. Copy api/.env.example to api/.env and configure"
echo "3. Run the database migrations: cd api && npm run db:migrate"
echo "4. Build the frontend: npm run build"
echo "5. Start the API with PM2: pm2 start api/dist/index.js --name nexpert-api"
echo "6. Set up SSL: sudo certbot --nginx -d nexpert.app -d www.nexpert.app"
echo ""
echo "Remember to:"
echo "- Change the PostgreSQL password in this script"
echo "- Configure Stripe keys in api/.env"
echo "- Set up automated backups"
echo ""
