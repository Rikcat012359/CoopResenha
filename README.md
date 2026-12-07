# CoopResenha

Chat em tempo real para a comunidade SM64CoopDX.

## Arquivos
- `index.html`: interface do chat e configurações.
- `firestore.rules`: regras de acesso ao Firestore.
- `files/main.js`: processo principal do Electron e notificações nativas do Windows.
- `files/preload.js`: ponte IPC restrita entre o chat e o Electron.
- `files/package.json`: dependências e configuração do instalador Windows.

## Notificações
O aplicativo usa notificações nativas do Electron/Windows. No chat, abra **Ações > Configurações**, ative **Notificações nativas do Windows (EXE)** e clique em **Testar notificação**. Com essa opção ligada, a economia de bateria não pausa os listeners de mensagens em segundo plano. O site aberto em navegador não solicita permissões nem mostra notificações de navegador. Como o EXE carrega o site publicado, atualizações em `index.html` entram em vigor sem reconstruir o instalador.

## Gerar o instalador
O workflow `.github/workflows/desktop-release.yml` cria o instalador Windows a partir da pasta `files`. Execute-o em **Actions** e informe uma nova tag de release.
