# Central de Tutoriais — CPS Carreiras

Portal web de tutoriais, manuais e vídeos da plataforma **CPS Carreiras** (Centro Paula Souza), organizado por perfil de usuário: **Aluno**, **Professor**, **Superintendente / Coordenador** e **Administrador**.

## Stack

- **Next.js** (App Router) + **React** + **TypeScript**
- **Tailwind CSS** + **Lucide Icons**

## Executando localmente

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000`.

Para reproduzir os vídeos localmente a partir de uma pasta no computador, copie `.env.example` para `.env.local` e preencha `VIDEO_STORAGE_DIR`.

## Deploy na Vercel

1. Importe este repositório em [vercel.com/new](https://vercel.com/new).
2. O framework **Next.js** é detectado automaticamente (`npm run build`).
3. **Vídeos em produção:** os prints e os 8 manuais completos (`.pdf` e `.docx`) já acompanham o repositório. Para os vídeos `.mp4`, hospede a pasta `vídeos/portal` em um storage público (como **Vercel Blob**, **Cloudflare R2** ou **GitHub Releases**) e configure a variável de ambiente:

```env
NEXT_PUBLIC_VIDEO_CDN_BASE=https://sua-url-base-dos-videos
```
