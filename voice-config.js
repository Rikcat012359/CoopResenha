// Configuração das chamadas do CoopResenha.
// A API Key abaixo é específica de uma credencial TURN da Metered.
// Nunca coloque a Secret Key geral da conta neste arquivo.
window.COOPRESENHA_VOICE_CONFIG = {
  // Copie o domínio exibido em Metered > Developers, sem caminho.
  // Exemplo de formato: "sua-aplicacao.metered.live"
  meteredDomain: "coopresenha.metered.live",

  // Copie a API Key da credencial em Get credential > Show API Key.
  // Não use Username, Password nem a Secret Key geral da conta.
  meteredApiKey: "355a1c5ad670e7a43806cb8ff20e83ebc982",

  // Deixe false normalmente. true força o uso de TURN para diagnóstico.
  forceRelay: false
};
