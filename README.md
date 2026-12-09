# CoopResenha

Chat em tempo real para a comunidade SM64CoopDX.

## Recursos
- Cadastro e login com nome de usuário e senha.
- Espaço principal **CoopResenha** com o canal de texto **#geral**.
- Salas de voz **Geral** e **SM64CoopDX** com chamadas reais de áudio em tempo real.
- Conversas privadas reunidas na mesma barra lateral, com foto de perfil, presença e contador de mensagens não lidas.

- Navegação de comunidades inspirada no Discord: coluna lateral de servidores com ícones/imagens, cabeçalho da comunidade e lista direta de canais.
- Comunidades públicas ou privadas, com descrição, ícone enviado pelo criador, cor própria ou cor individual e convites por link.
- Canais de texto e chamadas de voz em listas separadas, sem categorias; cada sala tem configurações próprias de nome, ícone, descrição, cor e permissões.
- A cor configurada em cada chat ou chamada também aparece no destaque visual da lista de salas.
- Configurações do espaço CoopResenha para o canal #geral e as duas chamadas principais: moderadores podem alterar nome, ícone, descrição e limitar o acesso a usuários selecionados.
- Salas de voz das comunidades usam as permissões de acesso e fala configuradas nos cargos e nas configurações de cada canal.
- Chamadas com WebRTC: áudio, câmera e compartilhamento de tela, lista de participantes, controles individuais de mídia e limite de quatro participantes por chamada.
- Cargos personalizados com nome, cor, ordem e permissões. O dono pode atribuir vários cargos a uma mesma pessoa; até três cargos aparecem junto ao nome nas mensagens.
- Cargos base de dono, administrador, moderador e membro; permissões para ver canais, enviar mensagens, anexar arquivos, incorporar links, criar enquetes, fixar e moderar mensagens, gerenciar canais/participantes e criar convites.
- Participantes podem sair das comunidades; o dono permanece como proprietário.
- O dono pode excluir permanentemente a comunidade com confirmação pelo nome; a limpeza inclui canais, mensagens, enquetes, votos, fixações, dados auxiliares, cargos, participantes e convites.
- Conversas privadas entre dois usuários; cada conversa aparece com a foto de perfil da outra pessoa.
- Envio de mensagens e anexos de até 500 KB.
- Perfis com apelido, descrição e foto.
- Indicadores de presença, digitação e mensagens não lidas.
- Mensagens fixadas e ferramentas de moderação.
- Configurações pessoais: tema, sons, notificações nativas do Windows no EXE e economia de bateria. Com notificações nativas ligadas, o recebimento em segundo plano permanece conectado.
- Versão desktop para Windows (Electron), que carrega o site publicado.

## Arquivos principais
- `index.html`: interface, autenticação, chat e lógica das chamadas.
- `voice-config.js`: configuração pública da integração TURN da Metered (domínio e API Key limitada à credencial).
- `firestore.rules`: regras de acesso e validação dos dados.
- `.github/workflows/verify.yml`: verificações automáticas do site.

## Chamadas de voz e configuração TURN

As chamadas usam WebRTC com sinalização pelo Firestore, áudio, câmera e compartilhamento de tela. A chamada suporta até quatro participantes. O navegador tenta estabelecer a conexão direta quando possível e usa TURN quando a rede precisa de retransmissão.

A integração com a Metered é configurada em `voice-config.js`. Para ativá-la:

1. No painel da Metered, abra **Developers** e copie o domínio da aplicação (o domínio no formato `nome-da-aplicacao.metered.live`).
2. Na linha da credencial TURN, abra **Get credential** e depois **Show API Key**. Copie a **API Key da credencial**, não a Secret Key geral da conta.
3. Abra `voice-config.js` no GitHub e preencha `meteredDomain` e `meteredApiKey`.
4. Salve a alteração. O GitHub Pages publica o arquivo junto com o site; recarregue o CoopResenha antes de testar.

O app consulta `/api/v1/turn/credentials?apiKey=...` e usa a lista ICE retornada pela Metered. A API Key é específica de uma credencial TURN e a Metered documenta que ela pode ser usada no front-end. Ela não é a Secret Key geral da conta. Mesmo assim, quem tiver essa API Key poderá recuperar os dados da credencial correspondente; use uma credencial dedicada ao CoopResenha e revogue/rotacione-a caso seja exposta.

**Nunca coloque a Secret Key geral da Metered em `voice-config.js`, `index.html`, no Firestore ou em arquivos públicos.** O código mantém os servidores STUN atuais como fallback quando a configuração está vazia ou a API Metered falha. Por padrão, `forceRelay` fica desativado para permitir que o WebRTC escolha a rota mais adequada; só ative essa opção para diagnosticar redes que precisam obrigatoriamente de TURN.

Credenciais criadas no painel podem ser permanentes. A rotação automática de credenciais com expiração exige um processo de servidor que use a Secret Key fora do navegador; a Metered recomenda gerar credenciais de 48 horas e renová-las a cada 24 horas em produção. O CoopResenha, nesta integração estática, não faz essa rotação automática.

Uma credencial recém-criada pode levar até dois minutos para se propagar pela rede TURN da Metered. Se a primeira tentativa falhar logo após criar a credencial, aguarde a propagação e tente novamente.

**Importante:** depois de atualizar `firestore.rules`, publique as regras no Console do Firebase antes de testar as chamadas. Sem essa publicação, o Firestore bloqueará a presença e a sinalização.

## Configuração do Firebase
1. Em **Authentication > Sign-in method**, ative **Email/Password**.
2. Em **Authentication > Settings > Authorized domains**, autorize `rikcat012359.github.io`.
3. Em **Firestore Database > Rules**, publique o conteúdo atualizado de `firestore.rules` da branch `main`.
4. O projeto usa Firestore para perfis, mensagens, comunidades, canais, convites, conversas, presença e preferências. As regras de `firestore.rules` precisam ser publicadas manualmente após atualizações de segurança.

**Atenção:** atualizar `firestore.rules` no GitHub não publica as regras no Firebase. É necessário copiar o arquivo e clicar em **Publicar** no Console do Firebase.

## Publicação do site
O GitHub Pages publica a branch `main`, pasta `/(root)`. Endereço:
https://rikcat012359.github.io/CoopResenha/

## Aplicativo Windows
A branch `exe` contém o projeto Electron. O aplicativo abre o site do GitHub Pages, portanto alterações no site são disponibilizadas sem reconstruir o instalador. Só é necessário gerar um novo instalador quando o código do invólucro Electron ou suas dependências mudar.

## Notificações
O site aberto em navegador não solicita permissões nem envia notificações do navegador. O aplicativo Windows (EXE) usa notificações nativas do Electron. No EXE, ative **Notificações nativas do Windows** em Configurações e use **Testar notificação** para conferir a integração. A economia de bateria não pausa o recebimento enquanto essa opção estiver ligada. O EXE carrega o site publicado, então correções em `index.html` não exigem reconstruir o instalador.

## Login
O nome de usuário é convertido internamente em um endereço técnico terminado em `.invalid` para usar Firebase Authentication. O usuário não precisa fornecer um e-mail real. Nunca compartilhe sua senha.
