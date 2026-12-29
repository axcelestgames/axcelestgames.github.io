// ================================================================
//  É SÓ ESTE ARQUIVO QUE VOCÊ PRECISA EDITAR PARA PUBLICAR COISAS
//  Copie um bloco { ... }, cole, troque os textos. Não esqueça a
//  vírgula entre um bloco e outro.
// ================================================================

// Seus jogos (o primeiro da lista aparece primeiro)
const JOGOS = [
  {
    nome: "As Cinzas dos Valença",
    status: "Em desenvolvimento",
    descricao: "Terror 3D com cara de PlayStation 1. A casa dos Valença está em silêncio, a lanterna gasta pilha e o microfone escuta você.",
    capa: "img/cinzas.webp",
    cor: "#ff6a3d",
    mundo: "cinzas",      // animação do fundo: "cinzas", "neon" ou "ceu"
    fundo: "#190605",     // cor que o site assume quando este jogo aparece
    botao: "",      // ex.: "Baixar o jogo"
    link: ""        // endereço do botão. Vazio = sem botão
  },
  {
    nome: "Neon Vanguard",
    status: "Disponível",
    descricao: "Combate espacial arcade: desvie, atire e sobreviva. São 340 fases em 2 galáxias, da Via Láctea a Andrômeda, 7 modelos de nave com skins e os chefes da Monarquia Estelar.",
    capa: "img/neon-perfil.webp",
    video: "video/neon-vanguard.mp4",   // vídeo do jogo ("" = sem vídeo)
    poster: "img/neon-capa.webp",       // imagem que aparece antes do play
    imagens: ["img/neon-marte.webp", "img/neon-jupiter.webp"],
    cor: "#3fe3ff",
    mundo: "neon",
    fundo: "#12063a",
    botao: "Baixar na Amazon Appstore",
    link: "https://www.amazon.com/gp/product/B0HTSDF8PM"
  }
];

// Diário do estúdio (o mais novo em cima). Data no formato AAAA-MM-DD
const DIARIO = [
  {
    data: "2026-12-29",
    titulo: "Site novo no ar",
    texto: "A Axcelest ganhou uma casa própria. É aqui que as novidades dos jogos vão sair primeiro."
  },
  {
    data: "2026-12-29",
    titulo: "As Cinzas dos Valença a caminho do celular",
    texto: "O jogo ganhou controles na tela para Android e uma abertura nova do estúdio."
  }
];
