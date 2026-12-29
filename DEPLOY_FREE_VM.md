# Guaranteed \$0/mo Blenei Setup (Vercel + Free VM)

- **Frontend (already live, \$0/mo):** `https://blenei.vercel.app`
- **Backend + Worker + Postgres + Redis + HTTPS (\$0/mo forever):** Oracle Cloud Always Free ARM VM (`VM.Standard.A1.Flex`, up to 4 OCPUs / 24 GB RAM) running Docker Compose.

*(You can also run these exact commands on any Ubuntu VM with ≥ 4 GB RAM, such as an AWS/GCP/Azure free-trial VM.)*

## 1. Create the Free VM (Oracle Cloud Always Free)

1. Sign up / log in at `https://cloud.oracle.com`.
2. Go to **Compute → Instances → Create instance**:
   - **Image:** Ubuntu 24.04 (Canonical)
   - **Shape:** Ampere → `VM.Standard.A1.Flex` → **2 OCPUs, 12 GB RAM** (or up to 4 OCPUs / 24 GB RAM — still Always Free)
   - **Networking:** Public IPv4 enabled
   - **SSH key:** download your `.key` file
3. Open **ports `80` and `443`** in **VCN → Subnet → Security Lists → Add Ingress Rules** (Source `0.0.0.0/0`, TCP `80,443`).

## 2. Launch Blenei Backend + Automatic Free HTTPS

SSH into the VM and run:

```bash
# Install Docker
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
newgrp docker

# Open firewall ports on Ubuntu if ufw/iptables blocks them
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 80 -j ACCEPT
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 443 -j ACCEPT

# Clone your Blenei repo
git clone https://github.com/saikat1236/blenei.git
cd blenei/packages/twenty-docker

# Auto-generate .env with free HTTPS using nip.io (no domain purchase needed)
PUBLIC_IP=$(curl -s https://api.ipify.org)
API_DOMAIN="${PUBLIC_IP}.nip.io"
cat > .env << EOF
API_DOMAIN=${API_DOMAIN}
SERVER_URL=https://${API_DOMAIN}
FRONTEND_URL=https://blenei.vercel.app
AUTH_COOKIE_ALLOWED_ORIGINS=https://blenei.vercel.app
PG_DATABASE_NAME=blenei
PG_DATABASE_USER=blenei
PG_DATABASE_PASSWORD=$(openssl rand -hex 24)
ENCRYPTION_KEY=$(openssl rand -base64 32)
STORAGE_TYPE=local
EOF
echo "Your API URL will be: https://${API_DOMAIN}"

# Build & start server, worker, Postgres, Redis, and Caddy HTTPS
docker compose -f docker-compose.blenei.yml up -d --build
```

*(First build takes ~5–10 minutes on the VM. Watch progress with `docker compose -f docker-compose.blenei.yml logs -f server`.)*

## 3. Connect Vercel to Your New Free Backend

1. Wait until `curl https://<API_DOMAIN>/healthz` returns `{"status":"ok"}`.
2. Paste `https://<API_DOMAIN>` back into chat — I'll update `REACT_APP_SERVER_BASE_URL` on Vercel and redeploy `https://blenei.vercel.app` automatically.
3. Optional: to use your own domain later (e.g. `api.blenei.com`), point an `A` record to `PUBLIC_IP`, update `API_DOMAIN` and `SERVER_URL` in `.env`, and run `docker compose -f docker-compose.blenei.yml up -d`.
