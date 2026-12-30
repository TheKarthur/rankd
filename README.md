# Rankd

Aplicação web full-stack para criação, votação interativa (drag-and-drop) e visualização de resultados de rankings personalizados.

## Acesso

- **Demo ao vivo:** https://rankd.arthurpadilha.com/

## Funcionalidades

- **Criação de rankings (`/criar`)**: monte listas personalizadas de itens para votação.
- **Votação interativa (`/ranking/:id`)**: ordene os itens usando arrastar e soltar (`@dnd-kit`) com feedback visual (`canvas-confetti`).
- **Resultados (`/ranking/:id/resultados`)**: acompanhe a classificação consolidada dos votos.

## Tecnologias

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, React Router, `@dnd-kit`, Lucide React
- **Backend:** Node.js (pasta `backend/`)

## Como executar localmente

### Frontend

```bash
npm install
npm run dev
```

### Backend

```bash
cd backend
npm install
node server.js
```

## Deploy

Consulte [DEPLOY.md](./DEPLOY.md) para o passo a passo de deploy do backend em VPS com PM2.
