# 🚀 Deploy na VPS

## Pré-requisitos na VPS

```bash
# Verificar se Node.js está instalado (precisa v18+)
node --version

# Instalar PM2 globalmente (se não tiver)
npm install -g pm2
```

---

## 1. Copiar o backend para a VPS

```bash
# Do seu computador, envie a pasta backend via SCP:
scp -r backend/ usuario@IP_DA_VPS:/home/usuario/rankd/

# Ou via Git — faça push do projeto e clone na VPS
```

---

## 2. Instalar e iniciar o servidor na VPS

```bash
# Na VPS:
cd /home/usuario/rankd/backend
npm install

# Iniciar com PM2 (fica rodando em background, sobrevive a reinicializações)
pm2 start server.js --name rankd-api

# Salvar configuração do PM2
pm2 save
pm2 startup   # siga as instruções exibidas
```

O servidor fica disponível em: `http://IP_DA_VPS:3002`

---

## 3. Configurar Nginx como proxy reverso (opcional, mas recomendado)

Isso permite usar `https://api.seudominio.com` no lugar de `http://IP:3002`.

```nginx
# /etc/nginx/sites-available/rankd-api
server {
    listen 80;
    server_name api.seudominio.com;

    location / {
        proxy_pass http://localhost:3002;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/rankd-api /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# HTTPS com Certbot
sudo certbot --nginx -d api.seudominio.com
```

---

## 4. Configurar o frontend para usar a URL da VPS

No arquivo `.env` do projeto React:

```env
VITE_API_URL=https://api.seudominio.com
```

Depois faça o build do frontend:

```bash
npm run build
# Arquivos gerados em /dist — sirva com Nginx ou Vercel/Netlify
```

---

## 5. Servir o frontend pelo mesmo Nginx

```nginx
# /etc/nginx/sites-available/rankd
server {
    listen 80;
    server_name seudominio.com;

    root /home/usuario/rankd/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;  # necessário para React Router
    }
}
```

---

## Comandos úteis do PM2

```bash
pm2 status              # Ver se está rodando
pm2 logs rankd-api      # Ver logs em tempo real
pm2 restart rankd-api   # Reiniciar após mudanças
pm2 stop rankd-api      # Parar
```

---

## Estrutura de arquivos gerados

```
/home/usuario/rankd/backend/
├── server.js
├── package.json
└── data/               # criada automaticamente ao iniciar
    ├── rankings.json   # todos os rankings
    └── votes_<id>.json # votos por ranking
```

> **Backup:** Para fazer backup dos dados, basta copiar a pasta `data/`.
