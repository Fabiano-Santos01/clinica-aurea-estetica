# AURÉA — Estética & Bem-estar

Website conceitual de alto padrão para uma clínica de estética e bem-estar. Esta edição reorganiza a experiência em torno de uma narrativa de cuidado, integra os vídeos enviados para cada frente de tratamento e destaca os canais de contato.

## Direção visual

**Conceito:** spa arquitetônico contemporâneo, quiet luxury, ciência com sensibilidade.

**Paleta principal:**
- Porcelana: `#F7F3EC`
- Areia: `#EEE7DC`
- Pedra: `#DED2C2`
- Oliva: `#384438`
- Oliva profundo: `#242E26`
- Bronze: `#A67C54`
- Malva-espuma (seção de storytelling): `#E4CBD8`

**Tipografia:** Cormorant Garamond para títulos editoriais; DM Sans para interface e corpo. Fontes externas são carregadas do Google Fonts; há fallbacks locais.

## Como abrir no Windows

1. Extraia o ZIP.
2. Entre na pasta `AUREA-SERENE`.
3. Execute `ABRIR-SITE.bat`.
4. O site abrirá em `http://localhost:8080`.

Também é possível abrir um terminal dentro da pasta e executar:

```bash
python -m http.server 8080
```

Depois acesse `http://localhost:8080`.

## Estrutura

- `index.html` — homepage, vídeo principal, tratamentos, scroll storytelling, ambientes e contato.
- `tratamentos.html` — páginas/seções de estética facial, estética corporal, massagem facial e tecnologias.
- `sobre.html` — filosofia e apresentação do espaço.
- `contato.html` — contatos, redes sociais e formulário demonstrativo.
- `privacidade.html` — texto-base que precisa ser revisado para a operação real.
- `404.html` — página de rota não encontrada.
- `assets/css/styles.css` — design system, layout, responsividade e animações.
- `assets/js/main.js` — navegação, reveal, parallax, tilt, FAQ, formulário, autoplay contextual e links de contato.
- `assets/js/scene3d.js` — elemento 3D opcional com Three.js por CDN, com fallback quando WebGL/CDN não estiver disponível.
- `assets/js/config.js` — dados de contato e redes sociais configuráveis.
- `assets/images/` — logotipos, posters e imagens locais.
- `assets/video/` — vídeos locais otimizados.
- `extras/` — mídia sazonal que não faz parte da homepage permanente.

## Uso dos vídeos enviados

- `hero-science.mp4` — vídeo de `gemini_generated_video.mp4`, utilizado no Hero por conectar visualmente ciência, anatomia e estética.
- `ritual-story.mp4` — vídeo de mini spa/storytelling; é controlado pela rolagem na seção de fundo malva-espuma. O poster mostra os pequenos profissionais trabalhando no rosto e também é usado no card de estética facial.
- `body-massage.mp4` — derivado de `Massagem corporal.mp4`. As barras laterais pretas do arquivo original foram removidas por recorte central; utilizado na entrada de estética corporal.
- `facial-massage.mp4` — derivado de `Massagem_Facial_sem_letras(1).mp4`; aparece no card e em uma seção própria de massagem facial, com controles para reprodução manual.
- `extras/campanha-natal-sazonal.mp4` — `Clinica Natal.mp4`, preservado para campanha de fim de ano. Não aparece na homepage permanente por ser sazonal.

Os vídeos são reproduzidos sem áudio nos previews automáticos, para respeitar a experiência e o carregamento. Os players com controles permitem reprodução manual.

## Uso e tratamento das imagens

- `story-poster.webp` — mini profissionais realizando cuidado sobre o rosto, escolhido para estética facial.
- `reception-aurea.webp` — recepção com identidade AURÉA.
- `sculpture-wall.webp` — escultura facial e poltrona, usada na filosofia.
- `spa-architecture.webp` — arquitetura de spa com arcos e piscina.
- `treatment-suite.webp`, `ritual-room.webp` e `lounge-aurea.webp` — imagens editoriais complementares para a galeria de ambientes.
- A antiga peça floral com convite de casamento foi retirada integralmente da experiência.
- A faixa horizontal de benefícios também foi removida, evitando uma interrupção visual entre Hero e conteúdo.

## Interações

- Menu desktop e mobile.
- Header que muda ao rolar.
- Progresso de rolagem.
- Reveal animations com IntersectionObserver e fallback visível.
- Hero em vídeo autoplay/muted/loop com controle de pausa.
- Vídeos de tratamento que reproduzem apenas quando visíveis e quando as preferências permitem.
- Efeito tilt 3D nos cards em dispositivos com mouse.
- Scroll storytelling com scrubbing do vídeo e capítulos sincronizados.
- Vídeo de massagem facial com controles nativos.
- Galeria de ambientes com hover.
- FAQ expansível.
- Formulário com validação no navegador.
- Ícones de WhatsApp, Facebook, Instagram e TikTok em contato e rodapé.
- Botão flutuante de WhatsApp, com adaptação para mobile.
- Respeito a `prefers-reduced-motion` e `Save-Data`.

## Configurar dados oficiais

Edite `assets/js/config.js`:

```js
window.AUREA_CONFIG = {
  brand: 'AURÉA',
  whatsapp: '5511999999999', // número com DDI e DDD, apenas dígitos
  email: 'contato@seudominio.com.br',
  address: 'Endereço oficial',
  instagram: 'https://instagram.com/perfil-oficial',
  facebook: 'https://facebook.com/perfil-oficial',
  tiktok: 'https://tiktok.com/@perfil-oficial'
};
```

Não publique números, endereços ou perfis de exemplo. Enquanto os campos estiverem vazios, os ícones permanecem visíveis e direcionam para a seção de contato, sem inventar perfis ou números.

## Limites desta versão

- O site é um front-end estático; não possui backend ou banco de dados.
- O formulário valida os campos no navegador, mas não envia nem armazena as informações.
- WhatsApp e redes sociais precisam ser configurados com os dados oficiais.
- Agendamento, CRM, mapa, analytics e integrações ainda não estão conectados.
- A política de privacidade é um modelo e deve ser revisada para refletir a operação real e a LGPD.
- Não há depoimentos, resultados, profissionais, credenciais ou estatísticas apresentados como fatos.

## Publicação

A experiência usa HTML semântico, CSS moderno, JavaScript nativo, APIs do navegador (IntersectionObserver, ResizeObserver e requestAnimationFrame), vídeo HTML5 e Three.js 0.188.0 como aprimoramento 3D opcional via CDN. A página permanece navegável mesmo quando o 3D ou uma animação não estiver disponível.

Pode ser publicada em Render Static Site, Netlify, Vercel ou servidor compatível. Publique o conteúdo desta pasta como raiz do site. Antes da publicação comercial, configure domínio/HTTPS, canais oficiais, endpoint seguro para formulários e política de privacidade definitiva.
