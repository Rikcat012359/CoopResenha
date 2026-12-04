# CoopResenha

Chat global simples para amigos.

## Arquivos
- `index.html`: interface responsiva, cadastro/login e chat em tempo real.
- `firestore.rules`: regras iniciais de segurança do Firestore.

## Configuração necessária no Firebase
1. No Console do Firebase, abra **Authentication > Sign-in method** e ative **Email/Password**.
2. Abra **Firestore Database > Rules** e publique o conteúdo de `firestore.rules`.
3. Em Authentication > Settings > Authorized domains, adicione o domínio publicado pelo GitHub Pages (por exemplo, `rikcat012359.github.io`).

## Publicar no GitHub Pages
1. No repositório, abra **Settings > Pages**.
2. Em Build and deployment, escolha **Deploy from a branch**.
3. Selecione a branch `main` e a pasta `/ (root)), depois salve.
4. Aguarde a publicação. O endereço será `https://rikcat012359.github.io/CoopResenha/`.

## Como funciona o login
A tela pede nome de usuário e senha. Internamente, o app usa Firebase Authentication Email/Password com um endereço técnico `.invalid` derivado do nome. Nenhum e-mail é exibido nem enviado. Não armazene senhas em documentos do Firestore.

## Observações
- O chat é uma sala global chamada `# geral`; não há mensagens privadas.
- As mensagens ficam no Firestore e são atualizadas em tempo real.
- O domínio do GitHub Pages precisa estar autorizado no Firebase.
- Esta é uma primeira versão. Teste cadastro, login e envio de mensagens antes de compartilhar o endereço.
