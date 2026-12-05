# CoopResenha

Chat em tempo real para a comunidade SM64CoopDX.

## Recursos
- Cadastro e login com nome de usuário e senha.
- Sala geral, grupos **Mods** e **SMWCoopDX**.
- Conversas privadas entre dois usuários.
- Envio de mensagens e anexos de até 500 KB.
- Perfis com apelido, descrição e foto.
- Indicadores de presença, digitação e mensagens não lidas.
- Mensagens fixadas e ferramentas de moderação.
- Configurações pessoais: tema, sons, notificações e economia de bateria.
- Versão desktop para Windows (Electron), que carrega o site publicado.

## Arquivos principais
- `index.html`: interface, autenticação e lógica do chat.
- `firestore.rules`: regras de acesso e validação dos dados.
- `firebase-messaging-sw.js`: suporte do navegador a notificações push.
- `scripts/send_notifications.py`: rotina opcional de envio de notificações push.
- `.github/workflows/verify.yml`: verificações automáticas do site.
- `.github/workflows/notifications.yml`: rotina opcional de notificações push.

## Configuração do Firebase
1. Em **Authentication > Sign-in method**, ative **Email/Password**.
2. Em **Authentication > Settings > Authorized domains**, autorize `rikcat012359.github.io`.
3. Em **Firestore Database > Rules**, publique o conteúdo atualizado de `firestore.rules` da branch `main`.
4. O projeto usa Firestore para perfis, mensagens, grupos, conversas, presença e preferências.

**Atenção:** atualizar `firestore.rules` no GitHub não publica as regras no Firebase. É necessário copiar o arquivo e clicar em **Publicar** no Console do Firebase.

## Publicação do site
O GitHub Pages publica a branch `main`, pasta `/(root)`. Endereço:
https://rikcat012359.github.io/CoopResenha/

## Aplicativo Windows
A branch `exe` contém o projeto Electron. O aplicativo abre o site do GitHub Pages, portanto alterações no site são disponibilizadas sem reconstruir o instalador. Só é necessário gerar um novo instalador quando o código do invólucro Electron ou suas dependências mudar.

## Notificações push opcionais
O envio automatizado usa GitHub Actions e Firebase Admin SDK. Para ativá-lo, é necessário configurar o segredo `FIREBASE_SERVICE_ACCOUNT` em **Settings > Secrets and variables > Actions**. Nunca publique o JSON da conta de serviço no repositório nem o envie em conversas. A execução agendada pode atrasar; não é um sistema instantâneo.

## Login
O nome de usuário é convertido internamente em um endereço técnico terminado em `.invalid` para usar Firebase Authentication. O usuário não precisa fornecer um e-mail real. Nunca compartilhe sua senha.
