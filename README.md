# Sala Simples

Uma sala de conversa minimalista que roda inteira no navegador: **chat, canal de voz, compartilhamento de tela e envio de arquivos grandes**, sem cadastro, sem servidor próprio e sem guardar nada.

🔗 **Acesse:** https://guchape.github.io/Sala-Simples/

## Funcionalidades

- **Cor e emoji para cada pessoa:** ao entrar, você recebe uma cor e um emoji aleatórios que aparecem ao lado do seu nome no chat. Em uma mesma sala, duas pessoas nunca ficam com a mesma cor.
- **Salas por código:** basta compartilhar o link (`...#codigo-da-sala`) para outras pessoas entrarem.
- **Chat em tempo real:** as mensagens existem só enquanto a aba está aberta. Nada é gravado.
- **Voice chat opcional:** ao entrar na sala você não ouve ninguém. Só quem clica em **Entrar no Voice chat** fala e ouve; dá para silenciar o microfone e sair quando quiser. O 🎙️ aparece ao lado de quem está no Voice chat. O áudio usa Opus em alta qualidade, com supressão de ruído.
- **Câmera:** o botão **📷 Ligar câmera** envia seu vídeo (720p, 30 fps, sem áudio) só para quem está no Voice chat. Quem não está no Voice chat não recebe a câmera. A câmera aparece com a legenda "Câmera de …" e o 📷 ao lado do nome.
- **Quadros de vídeo:** telas e câmeras aparecem no mesmo palco. Sua prévia da câmera é espelhada (como num espelho); o que os outros recebem fica normal. Para ampliar, use o botão ⛶ ou toque na câmera; no iPhone abre o vídeo em tela cheia do próprio aparelho.
- **Qualidade da câmera:** o seletor escolhe 480p 15 fps (mais leve), 720p 30 fps (padrão) ou 1080p 30 fps (mais banda). Pode trocar com a câmera ligada. Cada câmera envia um vídeo separado para cada pessoa no Voice chat; com 3 ou mais pessoas o app avisa no chat e sugere 480p.
- **Câmera e navegadores:** se a permissão for negada, sem câmera ou câmera em uso, o app diz o que fazer. Se o aparelho não aceitar a qualidade escolhida, tenta com uma configuração mais simples. 🔄 **Trocar câmera** aparece no celular (frontal/traseira) ou com mais de uma câmera. Ao desligar, o app solta a câmera e o microfone (também ao fechar a aba). Em navegadores sem suporte a câmera (ou fora de HTTPS), o botão some.
- **Compartilhamento de tela:** transmita uma tela, janela ou aba para quem está na sala, com som, em três níveis de qualidade (1080p 60 fps, 720p 60 fps ou 1080p 30 fps).
- **Envio de arquivos grandes:** o arquivo vai direto de um navegador para o outro, em pedaços, com barra de progresso.
- **Imagens, vídeos e áudios no chat:** o que for enviado aparece direto no chat, com o link de download logo abaixo. Clique numa imagem para abri-la em tela cheia e clique de novo para dar zoom (arraste para mover; Esc ou ✕ para fechar). Vídeos e áudios têm play, volume, mudo e tela cheia.
- **Sem conta e sem instalação:** funciona em navegadores modernos (Chrome, Edge, Firefox) no computador.

## Como usar

1. Abra a página, escreva seu nome e um código de sala (ou gere um aleatório).
2. Clique em **Copiar link da sala** e envie para quem vai participar.
3. Use o chat, o Voice chat, o botão de tela e o 📎 para enviar arquivos.

## Como funciona

O projeto usa [PeerJS](https://peerjs.com/), uma biblioteca sobre **WebRTC**, a tecnologia que permite conexão direta entre navegadores.

- Cada pessoa ocupa uma "vaga" da sala (até 6). O ID de cada vaga é derivado do código da sala.
- Ao entrar, o navegador tenta se conectar a todas as outras vagas, formando uma malha em que todos falam com todos.
- Cada par de pessoas tem uma conexão de dados (chat e arquivos) e, quando necessário, chamadas de mídia (voz e tela).
- O servidor público do PeerJS é usado **apenas para apresentar os navegadores uns aos outros**. Mensagens, arquivos, áudio e vídeo trafegam direto entre os participantes.

### Eco na transmissão de tela

Ao compartilhar a tela com som, o navegador captura tudo o que toca no computador, inclusive a voz das outras pessoas do Voice chat. Sem tratamento, quem falou se ouviria de volta na transmissão. Para evitar isso, o som capturado passa por um **cancelador de eco** (`cancelador-eco.js`, um `AudioWorklet`) antes de ser enviado:

- Quem transmite tem uma cópia digital exata das vozes que está tocando. Elas servem de referência.
- Um filtro adaptativo (no domínio da frequência, cobrindo atrasos de até ~250 ms) aprende o caminho caixa de som → captura (atraso e volume) e subtrai a voz do som capturado.
- O som do que está na tela (vídeo, jogo, música) passa praticamente intacto. Em testes simulados o eco cai ~40 dB sozinho e some por completo quando há música junto.
- Roda no próprio navegador de quem transmite, usa poucos % de um núcleo e não envia nada para fora.

### Envio de arquivos

O arquivo é cortado em pedaços de 64 KB e enviado pelo canal de dados do WebRTC, com controle de fluxo para não sobrecarregar a conexão. Quem recebe remonta o arquivo e libera o download ao final.

## Privacidade

- Não há banco de dados nem registro de conversas: tudo fica apenas na memória das abas abertas.
- Não há login. Quem tiver o código da sala consegue entrar, então use códigos difíceis de adivinhar em conversas privadas.
- As conexões são criptografadas pelo próprio WebRTC.

## Limitações

- **Tamanho da sala:** até 6 pessoas. Como todos se conectam a todos, a voz e a tela consomem mais internet de quem transmite conforme a sala cresce. Funciona melhor com 2 a 4 pessoas.
- **Arquivos:** quem envia precisa manter a aba aberta até o fim. Quem recebe guarda o arquivo na memória antes de baixar, então arquivos de vários GB podem travar computadores com pouca RAM. O app avisa no progresso quando o arquivo passa de 400 MB no celular ou de 2 GB no computador.
- **Colar imagem:** copie uma imagem (print, foto, imagem de um site) e use **Ctrl+V** no chat. Ela aparece como anexo pendente acima do campo de texto; **Enter** envia, **✕** ou **Esc** remove. Texto colado continua normal.
- **Redes restritivas:** em algumas redes (empresas, faculdades, certos 4G) a conexão direta pode falhar. A solução é configurar um servidor TURN (veja a seção abaixo).
- **Dependência externa:** o servidor gratuito do PeerJS pode ficar instável ou indisponível ocasionalmente.

## Conectar pelo celular ou entre redes diferentes (TURN)

Quando duas pessoas estão em redes diferentes (por exemplo, o celular em 4G/5G e o computador no Wi-Fi), a conexão direta costuma ser bloqueada pelas operadoras e roteadores. Nesse caso cada um entra na sala e não enxerga o outro, como se fossem salas diferentes. O que resolve é um servidor **TURN**, que repassa o tráfego quando o caminho direto não existe. O [Metered Open Relay](https://metered.ca/tools/openrelay/) oferece 20 GB por mês de graça.

1. Crie uma conta grátis em https://dashboard.metered.ca/signup?tool=turnserver
2. No painel, anote o **nome do seu app** (o endereço fica `nome.metered.live`) e a **API Key**.
3. No `app.js`, no painel novo do Metered (Credentials) preencha `TURN_USUARIO` e `TURN_SENHA`; no painel antigo, `TURN_APP` e `TURN_API_KEY`. Envie para o GitHub e atualize o site (Ctrl+F5).
4. Confira: no topo da sala deve aparecer **Conectado · TURN ativo**. Se aparecer "sem TURN", os campos estão vazios ou incorretos.

A chave fica visível no código público do site. Para uso entre amigos isso é aceitável, mas qualquer pessoa poderia gastar a sua cota gratuita; se isso acontecer, gere uma chave nova no painel.

## Dicas

- **Fones de ouvido:** marque "Estou de fones" para desligar o cancelamento de eco; a voz fica mais natural. Sem fones, deixe desmarcado: com o eco desligado, o som que sai das caixas de som entra no microfone e os outros ouvem.
- **Som da voz bloqueado:** se o navegador bloquear o som de alguém no Voice chat, aparece no chat o botão **🔊 Ativar som da voz de …**.
- **Celular:** iPhone e iPad não permitem compartilhar a tela no navegador; o botão some e o app explica. A tela da sala usa a altura total da tela e os botões têm pelo menos 44 px de toque.
- **Som na transmissão de tela:** ao compartilhar, escolha "Tela inteira" e deixe ativo "Compartilhar áudio do sistema" (Windows), ou escolha uma "Guia" e ative "Compartilhar áudio da guia". Janelas e o Firefox não enviam som, e no Mac só o som de uma guia do Chrome/Edge funciona. A legenda do vídeo mostra 🔊 (com som) ou 🔇 (sem som). Se o Voice chat estiver ativo, a voz das outras pessoas que toca no seu computador é removida do som da transmissão por um filtro de cancelamento de eco (veja abaixo), então ninguém ouve a própria voz de volta, seja qualquer tela, janela ou guia. Nos primeiros segundos de conversa o filtro ainda está aprendendo e pode deixar passar um pouco de eco. Se o navegador não suportar o filtro, o app avisa no chat e a saída é compartilhar uma guia em vez da tela inteira. Se o filtro ficar 30 s sem receber a voz das outras pessoas, o app também avisa no chat.
- **Qualidade da tela:** escolha antes de compartilhar. "1080p 30 fps" é melhor para texto e slides; "720p 60 fps" é mais leve se a internet de quem transmite for lenta.
- **Windows diminuindo outros sons enquanto você fala:** é uma configuração do sistema. Vá em *Painel de Controle → Som → aba Comunicações* e marque "Não fazer nada".

## Estrutura do projeto

```
├── index.html   # estrutura da página
├── style.css    # estilo
├── app.js       # chat, voz, tela, arquivos e conexão P2P
├── cancelador-eco.js  # filtro que tira a voz do Voice chat do som da transmissão
└── README.md
```

## Rodando localmente

Não há dependências para instalar. Como microfone e captura de tela exigem `localhost` ou HTTPS, sirva a pasta com um servidor simples:

```bash
python -m http.server 8000
```

Depois abra `http://localhost:8000`.

## Tecnologias

HTML, CSS e JavaScript puro, com [PeerJS](https://peerjs.com/) (WebRTC).
