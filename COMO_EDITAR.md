# Como mexer no site

## Publicar um jogo ou uma novidade
1. No GitHub, abra o arquivo `conteudo.js` e clique no lápis (Edit).
2. Copie um bloco `{ ... }`, cole e troque os textos. Deixe a vírgula entre os blocos.
3. Clique em **Commit changes**. Em um ou dois minutos o site atualiza.

## Trocar a capa de um jogo
1. Envie a imagem para a pasta `img` (Add file > Upload files). Formato deitado, quadrada, ex.: 1024 x 1024.
2. Em `conteudo.js`, mude `capa: "img/nome-do-arquivo.png"`.

## Se o site ficar sem os jogos
Quase sempre é uma vírgula ou aspas faltando em `conteudo.js`. No histórico do arquivo dá para voltar à versão anterior.

## Jogo novo com mundo próprio
Em cada jogo, `fundo` é a cor que o site assume, `cor` é o destaque e `mundo` é a animação: `"cinzas"`, `"neon"` ou `"ceu"`.

## Vídeo e capturas de um jogo
Use os campos `video`, `poster` e `imagens` no bloco do jogo (veja o Neon Vanguard). Vídeo em MP4; pelo site do GitHub o limite é 25 MB por arquivo.

## Não apague
- `app-ads.txt`: verificação dos anúncios do Google.
- A seção "Política de Privacidade" do `index.html`: as lojas podem exigir esse endereço.
