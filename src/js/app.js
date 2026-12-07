const ROTAS = [
  "cadastro",
  "login",
  "inicio",
  "classificacao",
  "jogos",
  "clubes",
  "noticias",
  "simulador",
  "ajuda",
];

const ROTAS_AUTH = ["cadastro", "login"];

const TITULOS = {
  inicio: "Início",
  classificacao: "Classificação",
  jogos: "Jogos",
  clubes: "Clubes",
  noticias: "Notícias",
  simulador: "Simulador",
  ajuda: "Ajuda",
};

const ITENS_NAV = [
  { rota: "inicio", rotulo: "Início" },
  { rota: "classificacao", rotulo: "Classificação" },
  { rota: "jogos", rotulo: "Jogos" },
  { rota: "clubes", rotulo: "Clubes" },
  { rota: "noticias", rotulo: "Notícias" },
  { rota: "simulador", rotulo: "Simulador" },
];

let clubeSelecionadoCadastro = "GRE";
let mostrarTodosClubes = false;
let filtroClubes = "Todos";
let filtroNoticias = "Todas";
let rodadaSelecionada = 7;
let filtroJogos = "todos";
let rotaAtual = null;
let rotaAnteriorAjuda = "inicio";
let estadoSimulador = null;
let jogosSimuladorAtuais = [];
let mensagensAssistente = [];
let assistenteInicializado = false;

function obterUsuario() {
  try {
    return JSON.parse(sessionStorage.getItem("usuario"));
  } catch (erro) {
    return null;
  }
}

function sortearClube() {
  return CLUBES[Math.floor(Math.random() * CLUBES.length)];
}

function obterSiglaClube() {
  const salvo = sessionStorage.getItem("clube");
  if (salvo) {
    return salvo;
  }
  const clube = sortearClube();
  sessionStorage.setItem("clube", clube.sigla);
  return clube.sigla;
}

function obterClubeFoco() {
  return buscarClube(obterSiglaClube()) || CLUBES[0];
}

function obterLinhaClubeFoco() {
  return buscarClassificacao(obterClubeFoco().sigla) || CLASSIFICACAO[0];
}

function buscarClubePorNome(nome) {
  return CLUBES.find(function (clube) {
    return clube.nome === nome;
  });
}

function ehConvidado() {
  return sessionStorage.getItem("convidado") === "1";
}

function salvarSessao(usuario, clube) {
  sessionStorage.setItem("usuario", JSON.stringify(usuario));
  sessionStorage.setItem("clube", clube);
  sessionStorage.removeItem("convidado");
}

function limparSessao() {
  sessionStorage.removeItem("usuario");
  sessionStorage.removeItem("clube");
  sessionStorage.removeItem("convidado");
}

function rotaPadrao() {
  return obterUsuario() || ehConvidado() ? "inicio" : "cadastro";
}

function obterRota() {
  const hash = window.location.hash.replace(/^#/, "");
  if (ROTAS.includes(hash)) {
    return hash;
  }
  return rotaPadrao();
}

function escaparHtml(texto) {
  return String(texto)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function linkNav(item, rotaAtual, classeExtra) {
  const ativo = item.rota === rotaAtual ? " ativo" : "";
  return (
    '<a href="#' +
    item.rota +
    '" class="' +
    (classeExtra || "") +
    ativo +
    '">' +
    item.rotulo +
    "</a>"
  );
}

function montarCabecalho(rota) {
  const cabecalho = document.getElementById("cabecalho");

  if (ROTAS_AUTH.includes(rota)) {
    cabecalho.innerHTML =
      '<div class="container-app cabecalho-auth">' +
      '<a class="marca" href="#cadastro">Gauchão 2027</a>' +
      "</div>";
    return;
  }

  const usuario = obterUsuario();
  const clube = obterClubeFoco();
  const sigla = clube.sigla;
  const titulo = TITULOS[rota] || "Gauchão 2027";
  const navDesktop = ITENS_NAV.map(function (item) {
    return linkNav(item, rota, "nav-item");
  }).join("");

  cabecalho.innerHTML =
    '<div class="container-app cabecalho-conteudo">' +
    '<a class="marca marca-desktop" href="#inicio">Gauchão 2027</a>' +
    '<span class="titulo-mobile">' +
    (rota === "inicio" ? "Gauchão 2027" : titulo) +
    "</span>" +
    '<nav class="nav-desktop" aria-label="Navegação principal">' +
    navDesktop +
    "</nav>" +
    '<div class="cabecalho-acoes">' +
    '<a href="#ajuda" class="botao-ajuda">? Ajuda</a>' +
    (usuario && rota === "inicio"
      ? '<span class="saudacao so-desktop">Olá, ' +
        escaparHtml(usuario.nome) +
        "</span>"
      : "") +
    '<span class="avatar-clube so-desktop" title="' +
    (clube ? clube.nome : "Clube") +
    '">' +
    sigla +
    "</span>" +
    (rota === "inicio"
      ? '<span class="avatar-clube so-mobile" title="' +
        (clube ? clube.nome : "Clube") +
        '">' +
        sigla +
        "</span>"
      : "") +
    "</div>" +
    "</div>";
}

function montarNavegacaoInferior(rota) {
  const navegacao = document.getElementById("navegacao-inferior");

  if (ROTAS_AUTH.includes(rota)) {
    navegacao.hidden = true;
    navegacao.innerHTML = "";
    return;
  }

  navegacao.hidden = false;
  navegacao.innerHTML = ITENS_NAV.filter(function (item) {
    return item.rota !== "noticias";
  })
    .map(function (item) {
      return linkNav(item, rota, "");
    })
    .join("");
}

function telaEmConstrucao(rota, etapa) {
  const titulo = TITULOS[rota] || "Tela";
  return (
    '<section class="tela">' +
    '<div class="cartao cartao-etapa">' +
    '<h1 class="titulo-tela">' +
    titulo +
    "</h1>" +
    '<p class="texto-suave">Esta tela será implementada na ' +
    etapa +
    ".</p>" +
    "</div>" +
    "</section>"
  );
}

/* Cadastro */
function escudoOpcaoClube(clube, selecionado) {
  return (
    '<button type="button" class="opcao-clube' +
    (selecionado ? " selecionado" : "") +
    '" data-clube="' +
    clube.sigla +
    '" role="radio" aria-checked="' +
    (selecionado ? "true" : "false") +
    '">' +
    '<span class="escudo-opcao ' +
    (selecionado ? "azul" : "cinza") +
    '">' +
    clube.sigla +
    "</span>" +
    '<span class="nome-opcao">' +
    clube.nome +
    "</span>" +
    "</button>"
  );
}

function opcaoVerTodos() {
  return (
    '<button type="button" class="opcao-clube" id="ver-todos-clubes">' +
    '<span class="escudo-opcao cinza">+</span>' +
    '<span class="nome-opcao">Ver todos</span>' +
    "</button>"
  );
}

function montarGradeClubes() {
  const lista = mostrarTodosClubes ? CLUBES : CLUBES.slice(0, 5);
  let html = lista
    .map(function (clube) {
      return escudoOpcaoClube(clube, clube.sigla === clubeSelecionadoCadastro);
    })
    .join("");

  if (!mostrarTodosClubes) {
    html += opcaoVerTodos();
  }
  return html;
}

function ligarEventosClubes() {
  const grade = document.getElementById("grade-clubes");
  if (!grade) {
    return;
  }

  grade.querySelectorAll(".opcao-clube[data-clube]").forEach(function (botao) {
    botao.addEventListener("click", function () {
      clubeSelecionadoCadastro = botao.dataset.clube;
      grade.querySelectorAll(".opcao-clube[data-clube]").forEach(function (item) {
        const selecionado = item.dataset.clube === clubeSelecionadoCadastro;
        item.classList.toggle("selecionado", selecionado);
        item.setAttribute("aria-checked", selecionado ? "true" : "false");
        const escudo = item.querySelector(".escudo-opcao");
        escudo.classList.toggle("azul", selecionado);
        escudo.classList.toggle("cinza", !selecionado);
      });
    });
  });

  const verTodos = document.getElementById("ver-todos-clubes");
  if (verTodos) {
    verTodos.addEventListener("click", function () {
      mostrarTodosClubes = true;
      grade.innerHTML = montarGradeClubes();
      ligarEventosClubes();
    });
  }
}

function telaCadastro() {
  clubeSelecionadoCadastro = "GRE";
  mostrarTodosClubes = false;

  return (
    '<section class="tela tela-auth">' +
    '<div class="formulario-auth">' +
    '<h1 class="titulo-auth">Qual é o seu time?</h1>' +
    '<p class="subtitulo-auth">Vamos destacar o seu clube em toda a plataforma. Você pode trocar depois.</p>' +
    '<div class="grade-clubes" id="grade-clubes" role="radiogroup" aria-label="Escolha do clube">' +
    montarGradeClubes() +
    "</div>" +
    '<div id="mensagem-cadastro"></div>' +
    '<form id="form-cadastro" novalidate>' +
    '<div class="campo">' +
    '<label for="nome">Nome</label>' +
    '<input id="nome" name="nome" type="text" placeholder="Como quer ser chamado" autocomplete="name">' +
    '<p class="erro-campo" id="erro-nome"></p>' +
    "</div>" +
    '<div class="campo">' +
    '<label for="email">E-mail</label>' +
    '<input id="email" name="email" type="email" placeholder="voce@email.com" autocomplete="email">' +
    '<p class="erro-campo" id="erro-email"></p>' +
    "</div>" +
    '<div class="campo">' +
    '<label for="senha">Senha</label>' +
    '<input id="senha" name="senha" type="password" placeholder="Mínimo 8 caracteres" autocomplete="new-password">' +
    '<p class="erro-campo" id="erro-senha"></p>' +
    "</div>" +
    '<button class="botao-principal" type="submit">Criar conta</button>' +
    '<button class="botao-secundario" type="button" id="continuar-sem-cadastro">Continuar sem cadastro</button>' +
    '<p class="rodape-auth">Já tem conta? <a href="#login">Entrar</a></p>' +
    "</form>" +
    "</div>" +
    "</section>"
  );
}

/* Login */
function telaLogin() {
  return (
    '<section class="tela tela-auth">' +
    '<div class="formulario-auth">' +
    '<h1 class="titulo-auth">Entre na sua conta</h1>' +
    '<p class="subtitulo-auth">Acompanhe o seu time e continue de onde parou.</p>' +
    '<form id="form-login" novalidate>' +
    '<div class="campo">' +
    '<label for="email">E-mail</label>' +
    '<input id="email" name="email" type="email" placeholder="voce@email.com" autocomplete="email">' +
    '<p class="erro-campo" id="erro-email"></p>' +
    "</div>" +
    '<div class="campo">' +
    '<label for="senha">Senha</label>' +
    '<input id="senha" name="senha" type="password" placeholder="Mínimo 8 caracteres" autocomplete="current-password">' +
    '<p class="erro-campo" id="erro-senha"></p>' +
    "</div>" +
    '<button class="botao-principal" type="submit">Entrar</button>' +
    '<button class="botao-secundario" type="button" id="continuar-sem-cadastro">Continuar sem cadastro</button>' +
    '<p class="rodape-auth">Ainda não tem conta? <a href="#cadastro">Criar conta</a></p>' +
    "</form>" +
    "</div>" +
    "</section>"
  );
}

/* Início */
function linhaUltimoResultado(resultado) {
  return (
    '<li>' +
    '<span class="time-resultado">' +
    resultado.mandante +
    "</span>" +
    '<span class="placar">' +
    resultado.golsMandante +
    " × " +
    resultado.golsVisitante +
    "</span>" +
    '<span class="time-resultado time-fora">' +
    resultado.visitante +
    "</span>" +
    "</li>"
  );
}

function linhaMiniClassificacao(linha) {
  const destaque = linha.sigla === obterSiglaClube() ? " linha-destaque" : "";
  return (
    "<tr" +
    destaque +
    ">" +
    "<td>" +
    linha.posicao +
    "</td>" +
    "<td>" +
    linha.nome +
    "</td>" +
    "<td>" +
    linha.pontos +
    "</td>" +
    "<td>" +
    linha.jogos +
    "</td>" +
    "<td>" +
    (linha.saldo > 0 ? "+" + linha.saldo : linha.saldo) +
    "</td>" +
    "</tr>"
  );
}

function linhaJogador(jogador) {
  return (
    "<li>" +
    "<span>" +
    jogador.nome +
    " · " +
    jogador.posicao +
    "</span>" +
    '<span class="jogador-numero">' +
    jogador.numero +
    "</span>" +
    "</li>"
  );
}

function resultadosDoClube(clube) {
  const resultados = [];
  RODADAS.forEach(function (rodada) {
    if (rodada.tipo !== "resultados") {
      return;
    }
    rodada.jogos.forEach(function (jogo) {
      if (jogo.mandante === clube.nome || jogo.visitante === clube.nome) {
        resultados.push({
          mandante: jogo.mandante,
          golsMandante: jogo.golsMandante,
          golsVisitante: jogo.golsVisitante,
          visitante: jogo.visitante,
          rodada: rodada.numero,
        });
      }
    });
  });
  return resultados;
}

function obterUltimosResultadosClube(clube, limite) {
  const resultados = resultadosDoClube(clube);
  return resultados.slice(-(limite || 3));
}

function obterUltimoResultadoClube(clube) {
  const resultados = resultadosDoClube(clube);
  return resultados.length ? resultados[resultados.length - 1] : null;
}

function obterJogoClubeNaRodada(clube, numero) {
  const rodada = buscarRodada(numero);
  if (!rodada) {
    return null;
  }
  return rodada.jogos.find(function (jogo) {
    return jogo.mandante === clube.nome || jogo.visitante === clube.nome;
  });
}

function obterProximoJogoClube(clube) {
  const rodadas = RODADAS.filter(function (rodada) {
    return rodada.tipo === "proximos";
  }).sort(function (a, b) {
    return a.numero - b.numero;
  });

  for (let indice = 0; indice < rodadas.length; indice += 1) {
    const rodada = rodadas[indice];
    const jogo = rodada.jogos.find(function (partida) {
      return partida.mandante === clube.nome || partida.visitante === clube.nome;
    });
    if (jogo) {
      const mandante = buscarClubePorNome(jogo.mandante);
      const visitante = buscarClubePorNome(jogo.visitante);
      const casa = jogo.mandante === clube.nome;
      return {
        mandante: jogo.mandante,
        visitante: jogo.visitante,
        horario: jogo.horario,
        rodada: rodada.numero,
        casa: casa,
        adversario: casa ? visitante : mandante,
        mandanteClube: mandante,
        visitanteClube: visitante,
      };
    }
  }

  return null;
}

function formatarHorario(horario) {
  const partes = String(horario || "").split(" ");
  const dia = partes[0] || "";
  const hora = partes.slice(1).join(" ");
  const dias = {
    Dom: "Domingo",
    Seg: "Segunda",
    Ter: "Terça",
    Qua: "Quarta",
    Qui: "Quinta",
    Sex: "Sexta",
    Sáb: "Sábado",
  };
  return {
    curto: dia + (hora ? ", " + hora : ""),
    longo: (dias[dia] || dia) + (hora ? ", " + hora : ""),
  };
}

function calcularProbabilidadesConfronto(clube, adversario) {
  const diferenca = adversario ? adversario.posicao - clube.posicao : 0;
  const vitoria = Math.max(25, Math.min(70, 50 + diferenca * 4));
  const empate = 24;
  const derrota = Math.max(1, 100 - vitoria - empate);
  return { vitoria: vitoria, empate: empate, derrota: derrota };
}

function resultadoParaForma(jogo, clube) {
  const golsPro = jogo.mandante === clube.nome ? jogo.golsMandante : jogo.golsVisitante;
  const golsContra = jogo.mandante === clube.nome ? jogo.golsVisitante : jogo.golsMandante;
  if (golsPro > golsContra) {
    return "V";
  }
  return golsPro === golsContra ? "E" : "D";
}

function obterResumoClubeFoco() {
  const clube = obterClubeFoco();
  const linha = obterLinhaClubeFoco();
  return {
    rodada: 7,
    variacao: linha.variacao || 0,
    posicao: linha.posicao,
    pontos: linha.pontos,
    ultimos: obterUltimosResultadosClube(clube).map(function (jogo) {
      return resultadoParaForma(jogo, clube);
    }),
  };
}

function obterNoticias() {
  const clube = obterClubeFoco();
  const proximo = obterProximoJogoClube(clube);
  const adversario = proximo && proximo.adversario ? proximo.adversario.nome : "próximo adversário";
  const ultimo = obterUltimoResultadoClube(clube);
  const resumoResultado = ultimo
    ? "Resultado da rodada " + ultimo.rodada + " e próximos passos do time na competição."
    : "Campanha do time na competição e próximos desafios.";
  return [
    {
      id: 1,
      titulo: clube.nome + " se prepara para a próxima rodada",
      resumo: resumoResultado,
      tempo: "há 1 hora",
      categoria: "Meu clube",
    },
    {
      id: 2,
      titulo: "Regulamento do Gauchão 2027 é atualizado",
      resumo: "Entenda as regras da fase de grupos e os critérios de desempate.",
      tempo: "há 3 horas",
      categoria: "Regulamento",
    },
    {
      id: 3,
      titulo: "Arbitragem define escala para " + clube.nome + " x " + adversario,
      resumo: "Escala da próxima partida do " + clube.nome + " na competição.",
      tempo: "ontem",
      categoria: "Arbitragem",
    },
    {
      id: 4,
      titulo: clube.nome + " ajusta time para enfrentar " + adversario,
      resumo: "Preparação para o próximo compromisso pelo Gauchão.",
      tempo: "ontem",
      categoria: "Meu clube",
    },
  ];
}

function telaInicio() {
  const clube = obterClubeFoco();
  const linha = obterLinhaClubeFoco();
  const resumo = obterResumoClubeFoco();
  const proximo = obterProximoJogoClube(clube);
  const noticia = obterNoticias()[0];
  const probabilidades = proximo
    ? calcularProbabilidadesConfronto(clube, proximo.adversario)
    : { vitoria: 0, empate: 0, derrota: 0 };
  const horario = proximo
    ? formatarHorario(proximo.horario)
    : { curto: "", longo: "" };
  const local = proximo
    ? proximo.casa
      ? clube.estadio
      : proximo.adversario.estadio
    : "";
  const variacaoSeta =
    resumo.variacao > 0 ? "▲ " : resumo.variacao < 0 ? "▼ " : "";
  const variacaoTexto =
    resumo.variacao > 0
      ? "subiu " + resumo.variacao + " posições"
      : resumo.variacao < 0
        ? "caiu " + Math.abs(resumo.variacao) + " posições"
        : "manteve a posição";
  const chanceClassificacao = linha.classificacao;
  const riscoRebaixamento = estimarRebaixamentoSimulador(linha.posicao);

  const miniClassificacao = CLASSIFICACAO.filter(function (linhaTabela) {
    return linhaTabela.posicao <= 4;
  })
    .map(linhaMiniClassificacao)
    .join("");

  const ultimos = obterUltimosResultadosClube(clube)
    .map(linhaUltimoResultado)
    .join("");
  const jogadores = JOGADORES_DESTAQUE.map(linhaJogador).join("");

  let proximoJogoHtml = "";
  if (proximo) {
    proximoJogoHtml =
      '<div class="cartao proximo-jogo">' +
      '<h2 class="titulo-cartao">Próximo jogo · <span class="so-mobile">' +
      horario.curto +
      '</span><span class="so-desktop">' +
      horario.longo +
      " · " +
      local +
      "</span></h2>" +
      '<div class="confronto">' +
      '<div class="time-confronto"><span class="escudo">' +
      (proximo.mandanteClube ? proximo.mandanteClube.sigla : "") +
      "</span><span>" +
      proximo.mandante +
      "</span></div>" +
      '<span class="versus">X</span>' +
      '<div class="time-confronto"><span class="escudo escudo-cinza">' +
      (proximo.visitanteClube ? proximo.visitanteClube.sigla : "") +
      "</span><span>" +
      proximo.visitante +
      "</span></div>" +
      "</div>" +
      '<div class="barra-probabilidades">' +
      '<span class="segmento-vitoria" style="width:' +
      probabilidades.vitoria +
      '%"></span>' +
      '<span class="segmento-empate" style="width:' +
      probabilidades.empate +
      '%"></span>' +
      '<span class="segmento-derrota" style="width:' +
      probabilidades.derrota +
      '%"></span>' +
      "</div>" +
      '<div class="legenda-probabilidades">' +
      "<span>Vitória " +
      probabilidades.vitoria +
      "%</span>" +
      "<span>Empate " +
      probabilidades.empate +
      "%</span>" +
      "<span>Derrota " +
      probabilidades.derrota +
      "%</span>" +
      "</div>" +
      '<div class="estimativa">' +
      '<span class="selo-estimativa">Estimativa</span>' +
      '<a href="#ajuda" class="link-roxo">Como calculamos?</a>' +
      "</div>" +
      "</div>";
  } else {
    proximoJogoHtml =
      '<div class="cartao proximo-jogo">' +
      '<h2 class="titulo-cartao">Próximo jogo</h2>' +
      '<p class="texto-suave">Nenhum jogo agendado.</p>' +
      "</div>";
  }

  return (
    '<section class="tela tela-inicio">' +
    '<div class="grade-inicio">' +
    '<div class="coluna-principal">' +
    '<div class="cartao-destaque">' +
    '<div class="destaque-esquerda">' +
    '<span class="escudo-grande">' +
    clube.sigla +
    "</span>" +
    '<div class="destaque-info">' +
    '<h1 class="destaque-nome">' +
    clube.nome +
    "</h1>" +
    '<p class="destaque-meta">Rodada ' +
    resumo.rodada +
    " · " +
    variacaoSeta +
    '<span class="so-desktop">' +
    variacaoTexto +
    "</span><span class=\"so-mobile\">" +
    variacaoTexto +
    "</span></p>" +
    '<p class="destaque-forma so-desktop">' +
    resumo.ultimos.join(" ") +
    "</p>" +
    "</div>" +
    "</div>" +
    '<div class="destaque-posicao">' +
    '<span class="posicao-numero">' +
    resumo.posicao +
    "º</span>" +
    '<span class="posicao-pontos"><span class="so-desktop">' +
    resumo.pontos +
    " pontos</span><span class=\"so-mobile\">" +
    resumo.pontos +
    " pts</span></span>" +
    "</div>" +
    "</div>" +
    proximoJogoHtml +
    '<div class="linha-indicadores">' +
    '<div class="cartao indicador">' +
    '<h3 class="indicador-titulo"><span class="so-mobile">Classificação</span><span class="so-desktop">Chance de classificação</span></h3>' +
    '<p class="indicador-valor">' +
    chanceClassificacao +
    "%</p>" +
    '<div class="barra-indicador"><span class="barra-verde" style="width:' +
    chanceClassificacao +
    '%"></span></div>' +
    "</div>" +
    '<div class="cartao indicador">' +
    '<h3 class="indicador-titulo"><span class="so-mobile">Rebaixamento</span><span class="so-desktop">Risco de rebaixamento</span></h3>' +
    '<p class="indicador-valor">' +
    riscoRebaixamento +
    "%</p>" +
    '<div class="barra-indicador"><span class="barra-vermelha" style="width:' +
    riscoRebaixamento +
    '%"></span></div>' +
    "</div>" +
    "</div>" +
    '<div class="cartao ultimos-resultados">' +
    '<h2 class="titulo-cartao">Últimos resultados</h2>' +
    "<ul>" +
    ultimos +
    "</ul>" +
    "</div>" +
    '<div class="cartao noticias-preview">' +
    '<div class="noticias-preview-topo">' +
    '<h2 class="titulo-cartao">Notícias</h2>' +
    '<a href="#noticias" class="link-roxo">Ver todas as notícias</a>' +
    "</div>" +
    '<p class="noticia-preview-titulo">' +
    noticia.titulo +
    "</p>" +
    '<p class="texto-suave texto-pequeno">' +
    noticia.resumo +
    " · " +
    noticia.tempo +
    "</p>" +
    "</div>" +
    "</div>" +
    '<aside class="coluna-lateral">' +
    '<div class="cartao mini-classificacao">' +
    '<h2 class="titulo-cartao">Classificação</h2>' +
    '<div class="tabela-mini-wrapper">' +
    '<table class="tabela-mini">' +
    "<thead><tr><th>#</th><th>Clube</th><th>P</th><th>J</th><th>SG</th></tr></thead>" +
    "<tbody>" +
    miniClassificacao +
    "</tbody>" +
    "</table>" +
    "</div>" +
    '<div class="legenda-zonas">' +
    '<span><span class="ponto ponto-verde"></span>Classificados</span>' +
    '<span><span class="ponto ponto-vermelho"></span>Rebaixamento</span>' +
    "</div>" +
    '<p class="legenda-tabela">P pontos · J jogos · SG saldo de gols</p>' +
    '<a href="#ajuda" class="link-roxo">Ver Ajuda</a>' +
    "</div>" +
    '<div class="cartao jogadores">' +
    '<h2 class="titulo-cartao">Jogadores em destaque</h2>' +
    "<ul>" +
    jogadores +
    "</ul>" +
    "</div>" +
    '<div class="cartao-assistente-virtual">' +
    '<h2 class="titulo-cartao">Assistente virtual</h2>' +
    "<p>Simule cenários e tire dúvidas do regulamento.</p>" +
    '<button type="button" class="botao-link link-roxo" data-abrir-assistente>Abrir assistente</button>' +
    "</div>" +
    "</aside>" +
    "</div>" +
    "</section>"
  );
}

function telaEmConstrucaoPublica(rota, etapa) {
  return telaEmConstrucao(rota, etapa);
}

/* Classificação, jogos, clubes e notícias */
function formatarSaldo(valor) {
  return valor > 0 ? "+" + valor : String(valor);
}

function jogoDoClubeFoco(jogo) {
  const clube = obterClubeFoco();
  return jogo.mandante === clube.nome || jogo.visitante === clube.nome;
}

function linhaClassificacaoTabela(linha) {
  const classes = [];

  if (linha.sigla === obterSiglaClube()) {
    classes.push("linha-destaque");
  }
  if (linha.posicao <= 4) {
    classes.push("zona-classificacao");
  }
  if (linha.posicao > 4) {
    classes.push("linha-oculta-mobile");
  }
  if (linha.posicao >= 9) {
    classes.push("zona-rebaixamento");
  }

  return (
    '<tr class="' +
    classes.join(" ") +
    '">' +
    "<td>" +
    linha.posicao +
    "</td>" +
    "<td>" +
    linha.nome +
    "</td>" +
    "<td>" +
    linha.pontos +
    "</td>" +
    "<td>" +
    linha.jogos +
    "</td>" +
    '<td class="coluna-desktop">' +
    linha.vitorias +
    "</td>" +
    '<td class="coluna-desktop">' +
    linha.empates +
    "</td>" +
    '<td class="coluna-desktop">' +
    linha.derrotas +
    "</td>" +
    "<td>" +
    formatarSaldo(linha.saldo) +
    "</td>" +
    '<td class="coluna-desktop">' +
    linha.classificacao +
    "%</td>" +
    "</tr>"
  );
}

function linhaJogoResultado(jogo) {
  return (
    '<li class="jogo-resultado">' +
    '<span class="jogo-time">' +
    jogo.mandante +
    "</span>" +
    '<span class="placar">' +
    jogo.golsMandante +
    " × " +
    jogo.golsVisitante +
    "</span>" +
    '<span class="jogo-time jogo-visitante">' +
    jogo.visitante +
    "</span>" +
    "</li>"
  );
}

function linhaJogoFuturo(jogo) {
  return (
    '<li class="jogo-futuro">' +
    '<span class="jogo-nomes">' +
    jogo.mandante +
    " x " +
    jogo.visitante +
    "</span>" +
    '<span class="jogo-horario">' +
    jogo.horario +
    "</span>" +
    "</li>"
  );
}

function montarListaProximos(numero, apenasClubeFoco) {
  const rodada = buscarRodada(numero);
  if (!rodada) {
    return "";
  }

  let jogos = rodada.jogos;
  if (apenasClubeFoco) {
    jogos = jogos.filter(jogoDoClubeFoco);
  }

  if (!jogos.length) {
    return (
      '<p class="sem-jogos">Sem jogos do ' +
      obterClubeFoco().nome +
      " nesta rodada.</p>"
    );
  }

  return (
    '<ul class="lista-proximos">' +
    jogos.map(linhaJogoFuturo).join("") +
    "</ul>"
  );
}

function telaClassificacao() {
  const linhas = CLASSIFICACAO.map(linhaClassificacaoTabela).join("");

  return (
    '<section class="tela tela-classificacao">' +
    '<div class="grade-classificacao">' +
    '<div class="cartao card-classificacao">' +
    '<h2 class="titulo-cartao"><span class="so-mobile">Classificação</span><span class="so-desktop">Fase de grupos · Rodada 7</span></h2>' +
    '<table class="tabela-classificacao">' +
    "<thead><tr>" +
    "<th>#</th><th>Clube</th><th>P</th><th>J</th>" +
    '<th class="coluna-desktop">V</th>' +
    '<th class="coluna-desktop">E</th>' +
    '<th class="coluna-desktop">D</th>' +
    "<th>SG</th>" +
    '<th class="coluna-desktop">Classif.</th>' +
    "</tr></thead>" +
    "<tbody>" +
    linhas +
    "</tbody>" +
    "</table>" +
    '<div class="legenda-zonas">' +
    '<span><span class="ponto ponto-verde"></span>Classificados</span>' +
    '<span><span class="ponto ponto-vermelho"></span>Rebaixamento</span>' +
    "</div>" +
    '<p class="legenda-tabela"><span class="so-mobile">P pontos · J jogos · SG saldo de gols</span><span class="so-desktop">P pontos · J jogos · V vitórias · E empates · D derrotas · SG saldo de gols · Classif. chance estimada de classificação</span></p>' +
    '<a href="#ajuda" class="link-roxo">Ver Ajuda</a>' +
    "</div>" +
    '<aside class="coluna-classificacao">' +
    '<div class="cartao card-proxima-rodada">' +
    '<h2 class="titulo-cartao">Rodada 8</h2>' +
    montarListaProximos(8, false) +
    "</div>" +
    "</aside>" +
    "</div>" +
    "</section>"
  );
}

function montarPilulasRodadas() {
  return RODADAS.map(function (rodada) {
    const ativa = rodada.numero === rodadaSelecionada ? " ativa" : "";
    const oculta =
      rodada.numero === 5 || rodada.numero === 9
        ? " pilula-oculta-mobile"
        : "";

    return (
      '<button type="button" class="pilula' +
      ativa +
      oculta +
      '" data-rodada="' +
      rodada.numero +
      '">' +
      '<span class="so-mobile">R' +
      rodada.numero +
      "</span>" +
      '<span class="so-desktop">Rodada ' +
      rodada.numero +
      "</span>" +
      "</button>"
    );
  }).join("");
}

function montarCardRodada(numero) {
  const rodada = buscarRodada(numero);
  const apenasClubeFoco = filtroJogos === "meu-clube";
  const jogos = apenasClubeFoco
    ? rodada.jogos.filter(jogoDoClubeFoco)
    : rodada.jogos;
  const titulo =
    rodada.tipo === "resultados"
      ? "Rodada " + numero + " · resultados"
      : "Rodada " + numero + " · próximos jogos";

  let conteudo;
  if (rodada.tipo === "resultados") {
    conteudo = jogos.map(linhaJogoResultado).join("");
  } else {
    conteudo = jogos.map(linhaJogoFuturo).join("");
  }

  if (!conteudo) {
    conteudo =
      '<li class="sem-jogos">Sem jogos do ' +
      obterClubeFoco().nome +
      " nesta rodada.</li>";
  }

  let html =
    '<div class="cartao card-rodada">' +
    '<h2 class="titulo-cartao">' +
    titulo +
    "</h2>" +
    '<ul class="lista-jogos">' +
    conteudo +
    "</ul>";

  if (rodada.folga && !apenasClubeFoco) {
    html += '<p class="folga">Folga: ' + rodada.folga + "</p>";
  }

  html += "</div>";
  return html;
}

function montarLateralJogos() {
  let proxima = null;
  if (rodadaSelecionada <= 7) {
    proxima = 8;
  } else if (rodadaSelecionada === 8) {
    proxima = 9;
  }

  let html = "";

  if (proxima) {
    html +=
      '<div class="cartao card-proxima-rodada">' +
      '<h2 class="titulo-cartao"><span class="so-mobile">Rodada ' +
      proxima +
      '</span><span class="so-desktop">Próxima rodada · ' +
      proxima +
      "</span></h2>" +
      montarListaProximos(proxima, filtroJogos === "meu-clube") +
      "</div>";
  }

  const todosAtivo = filtroJogos === "todos" ? " ativa" : "";
  const clubeAtivo = filtroJogos === "meu-clube" ? " ativa" : "";

  html +=
    '<div class="cartao card-filtro">' +
    '<h2 class="titulo-cartao">Filtrar</h2>' +
    '<div class="pilulas-filtro">' +
    '<button type="button" class="pilula' +
    todosAtivo +
    '" data-filtro-jogos="todos">Todos os clubes</button>' +
    '<button type="button" class="pilula' +
    clubeAtivo +
    '" data-filtro-jogos="meu-clube">Só o ' +
    obterClubeFoco().nome +
    "</button>" +
    "</div>" +
    "</div>";

  return html;
}

function telaJogos() {
  rodadaSelecionada = 7;
  filtroJogos = "todos";

  return (
    '<section class="tela tela-jogos">' +
    '<div class="pilulas-rodadas" id="pilulas-rodadas">' +
    montarPilulasRodadas() +
    "</div>" +
    '<div class="grade-jogos">' +
    '<div class="coluna-jogos-principal" id="card-rodada">' +
    montarCardRodada(7) +
    "</div>" +
    '<aside class="coluna-jogos-lateral" id="lateral-jogos">' +
    montarLateralJogos() +
    "</aside>" +
    "</div>" +
    "</section>"
  );
}

function atualizarPilulasRodadas() {
  document.querySelectorAll("#pilulas-rodadas .pilula").forEach(function (botao) {
    botao.classList.toggle(
      "ativa",
      Number(botao.dataset.rodada) === rodadaSelecionada
    );
  });
}

function ligarBotoesFiltroJogos() {
  document.querySelectorAll("[data-filtro-jogos]").forEach(function (botao) {
    botao.addEventListener("click", function () {
      filtroJogos = botao.dataset.filtroJogos;
      atualizarJogos();
    });
  });
}

function atualizarJogos() {
  const card = document.getElementById("card-rodada");
  const lateral = document.getElementById("lateral-jogos");

  if (!card || !lateral) {
    return;
  }

  card.innerHTML = montarCardRodada(rodadaSelecionada);
  lateral.innerHTML = montarLateralJogos();
  atualizarPilulasRodadas();
  ligarBotoesFiltroJogos();
}

function montarCardClube(clube) {
  const destaque = clube.sigla === obterSiglaClube();

  return (
    '<li class="cartao card-clube">' +
    '<span class="escudo-clube ' +
    (destaque ? "azul" : "cinza") +
    '">' +
    clube.sigla +
    "</span>" +
    '<div class="clube-info">' +
    '<h2 class="clube-nome">' +
    clube.nome +
    "</h2>" +
    '<p class="clube-local">' +
    clube.cidade +
    " · " +
    clube.estadio +
    "</p>" +
    '<p class="clube-posicao">' +
    clube.posicao +
    "º · " +
    clube.pontos +
    " pts</p>" +
    "</div>" +
    "</li>"
  );
}

function clubesFiltrados() {
  if (filtroClubes === "Todos") {
    return CLUBES;
  }
  return CLUBES.filter(function (clube) {
    return clube.regiao === filtroClubes;
  });
}

function montarListaClubes() {
  const lista = clubesFiltrados();
  if (!lista.length) {
    return '<li class="texto-suave">Nenhum clube nesta região.</li>';
  }
  return lista.map(montarCardClube).join("");
}

function pilulaClubes(rotulo) {
  const ativa = filtroClubes === rotulo ? " ativa" : "";
  return (
    '<button type="button" class="pilula' +
    ativa +
    '" data-filtro-clube="' +
    rotulo +
    '">' +
    rotulo +
    "</button>"
  );
}

function telaClubes() {
  filtroClubes = "Todos";

  return (
    '<section class="tela tela-clubes">' +
    '<div class="pilulas-filtro" id="filtros-clubes">' +
    ["Todos", "Capital", "Serra", "Interior"].map(pilulaClubes).join("") +
    "</div>" +
    '<ul class="grade-cards-clubes" id="lista-clubes">' +
    montarListaClubes() +
    "</ul>" +
    "</section>"
  );
}

function atualizarClubes() {
  const lista = document.getElementById("lista-clubes");
  if (!lista) {
    return;
  }

  lista.innerHTML = montarListaClubes();
  document
    .querySelectorAll("#filtros-clubes .pilula")
    .forEach(function (botao) {
      botao.classList.toggle(
        "ativa",
        botao.dataset.filtroClube === filtroClubes
      );
    });
}

function noticiasFiltradas() {
  const noticias = obterNoticias();
  if (filtroNoticias === "Todas") {
    return noticias;
  }
  return noticias.filter(function (noticia) {
    return noticia.categoria === filtroNoticias;
  });
}

function montarNoticiaPrincipal(noticia, unica) {
  return (
    '<article class="cartao noticia-principal' +
    (unica ? " noticia-unica" : "") +
    '">' +
    '<div class="imagem-noticia imagem-grande"></div>' +
    '<h2 class="noticia-titulo-principal">' +
    noticia.titulo +
    "</h2>" +
    '<p class="texto-suave noticia-resumo">' +
    noticia.resumo +
    " · " +
    noticia.tempo +
    "</p>" +
    "</article>"
  );
}

function montarMaisNoticias(restantes) {
  if (!restantes.length) {
    return "";
  }

  const linhas = restantes
    .map(function (noticia) {
      return (
        '<li class="noticia-linha">' +
        '<span class="miniatura-noticia"></span>' +
        '<span class="noticia-linha-texto">' +
        '<span class="noticia-linha-titulo">' +
        noticia.titulo +
        "</span>" +
        '<span class="noticia-linha-tempo">' +
        noticia.tempo +
        "</span>" +
        "</span>" +
        "</li>"
      );
    })
    .join("");

  return (
    '<div class="cartao mais-noticias">' +
    '<h2 class="titulo-cartao">Mais notícias</h2>' +
    '<ul class="lista-mais-noticias">' +
    linhas +
    "</ul>" +
    "</div>"
  );
}

function montarConteudoNoticias() {
  const lista = noticiasFiltradas();

  if (!lista.length) {
    return '<div class="cartao"><p class="texto-suave">Nenhuma notícia nesta categoria.</p></div>';
  }

  const principal = lista[0];
  const restantes = lista.slice(1);
  const unica = restantes.length === 0;

  return (
    '<div class="grade-noticias' +
    (unica ? " grade-noticias-unica" : "") +
    '">' +
    montarNoticiaPrincipal(principal, unica) +
    montarMaisNoticias(restantes) +
    "</div>"
  );
}

function pilulaNoticia(rotulo) {
  const ativa = filtroNoticias === rotulo ? " ativa" : "";
  return (
    '<button type="button" class="pilula' +
    ativa +
    '" data-filtro-noticia="' +
    rotulo +
    '">' +
    rotulo +
    "</button>"
  );
}

function telaNoticias() {
  filtroNoticias = "Todas";

  return (
    '<section class="tela tela-noticias">' +
    '<div class="pilulas-filtro" id="filtros-noticias">' +
    ["Todas", "Meu clube", "Regulamento", "Arbitragem"]
      .map(pilulaNoticia)
      .join("") +
    "</div>" +
    '<div id="conteudo-noticias">' +
    montarConteudoNoticias() +
    "</div>" +
    "</section>"
  );
}

function atualizarNoticias() {
  const conteudo = document.getElementById("conteudo-noticias");
  if (!conteudo) {
    return;
  }

  conteudo.innerHTML = montarConteudoNoticias();
  document
    .querySelectorAll("#filtros-noticias .pilula")
    .forEach(function (botao) {
      botao.classList.toggle(
        "ativa",
        botao.dataset.filtroNoticia === filtroNoticias
      );
    });
}

function obterJogosSimulador(clube) {
  const jogo8 = obterJogoClubeNaRodada(clube, 8);
  const jogo9 = obterJogoClubeNaRodada(clube, 9);
  const adversario10 = buscarClube(ADVERSARIOS_R10[clube.sigla]) || CLUBES[0];
  const siglasExcluidas = [clube.sigla];

  [jogo8, jogo9].forEach(function (jogo) {
    if (!jogo) {
      return;
    }
    [jogo.mandante, jogo.visitante].forEach(function (nome) {
      const time = buscarClubePorNome(nome);
      if (time) {
        siglasExcluidas.push(time.sigla);
      }
    });
  });

  siglasExcluidas.push(adversario10.sigla);

  const rodada8 = buscarRodada(8);
  const outros = rodada8.jogos
    .filter(function (jogo) {
      const mandante = buscarClubePorNome(jogo.mandante);
      const visitante = buscarClubePorNome(jogo.visitante);
      const siglaMandante = mandante ? mandante.sigla : "";
      const siglaVisitante = visitante ? visitante.sigla : "";
      return (
        !siglasExcluidas.includes(siglaMandante) &&
        !siglasExcluidas.includes(siglaVisitante)
      );
    })
    .slice(0, 2);

  function placarModeloClube(jogo) {
    return jogo.mandante === clube.nome ? [1, 0] : [0, 1];
  }

  const jogos = [];

  if (jogo8) {
    jogos.push({
      rodada: 8,
      mandante: jogo8.mandante,
      visitante: jogo8.visitante,
      placarModelo: placarModeloClube(jogo8),
    });
  }

  outros.forEach(function (jogo, indice) {
    jogos.push({
      rodada: 8,
      mandante: jogo.mandante,
      visitante: jogo.visitante,
      placarModelo: indice === 0 ? [2, 0] : [1, 0],
    });
  });

  if (jogo9) {
    jogos.push({
      rodada: 9,
      mandante: jogo9.mandante,
      visitante: jogo9.visitante,
      placarModelo: placarModeloClube(jogo9),
    });
  }

  jogos.push({
    rodada: 10,
    mandante: clube.nome,
    visitante: adversario10.nome,
    placarModelo: [1, 0],
  });

  return jogos;
}

function criarEstadoSimulador() {
  return {
    modo: "personalizado",
    placares: jogosSimuladorAtuais.map(function () {
      return ["", ""];
    }),
    simulou: false,
    resultado: null,
  };
}

function clonarPlacares(placares) {
  return placares.map(function (par) {
    return [String(par[0]), String(par[1])];
  });
}

function montarAtalhosSimulador() {
  return ["vencer", "empatar", "perder", "personalizado"]
    .map(function (chave) {
      const ativa = estadoSimulador.modo === chave ? " ativa" : "";
      return (
        '<button type="button" class="pilula' +
        ativa +
        '" data-cenario="' +
        chave +
        '">' +
        CENARIOS_SIMULADOR[chave].rotulo +
        "</button>"
      );
    })
    .join("");
}

function montarJogosSimulador() {
  let html = "";
  let rodadaAtual = null;
  let grupoAberto = false;

  jogosSimuladorAtuais.forEach(function (jogo, indice) {
    if (jogo.rodada !== rodadaAtual) {
      if (grupoAberto) {
        html += "</div>";
      }
      html +=
        '<div class="grupo-rodada-simulador">' +
        '<h3 class="titulo-rodada-simulador">Rodada ' +
        jogo.rodada +
        "</h3>";
      rodadaAtual = jogo.rodada;
      grupoAberto = true;
    }

    const placar = estadoSimulador.placares[indice];

    html +=
      '<div class="linha-jogo-simulador">' +
      '<span class="time-simulador time-simulador-mandante">' +
      jogo.mandante +
      "</span>" +
      '<span class="placar-jogo-simulador">' +
      '<input class="entrada-placar-simulador" type="number" min="0" max="9" inputmode="numeric" placeholder="-" aria-label="Gols de ' +
      jogo.mandante +
      '" data-jogo="' +
      indice +
      '" data-lado="0" value="' +
      escaparHtml(placar[0]) +
      '">' +
      '<span class="x-simulador">x</span>' +
      '<input class="entrada-placar-simulador" type="number" min="0" max="9" inputmode="numeric" placeholder="-" aria-label="Gols de ' +
      jogo.visitante +
      '" data-jogo="' +
      indice +
      '" data-lado="1" value="' +
      escaparHtml(placar[1]) +
      '">' +
      "</span>" +
      '<span class="time-simulador time-simulador-visitante">' +
      jogo.visitante +
      "</span>" +
      "</div>";
  });

  if (grupoAberto) {
    html += "</div>";
  }

  return html;
}

function classeVariacaoSimulador(valor, tipo) {
  if (valor === 0) {
    return "variacao-neutra";
  }
  const positiva = tipo === "risco" ? valor < 0 : valor > 0;
  return positiva ? "variacao-positiva" : "variacao-negativa";
}

function textoVariacaoSimulador(valor) {
  if (valor === 0) {
    return "Sem variação";
  }
  return (valor > 0 ? "▲ " : "▼ ") + Math.abs(valor) + " p.p.";
}

function blocoEfeitoSimulador(rotulo, antes, depois, tipo, variacao) {
  if (depois === null) {
    return (
      '<div class="bloco-efeito-simulador">' +
      '<span class="rotulo-efeito">' +
      rotulo +
      "</span>" +
      '<p class="valor-efeito">' +
      antes +
      "%</p>" +
      '<span class="nota-efeito">Tabela atual</span>' +
      "</div>"
    );
  }

  return (
    '<div class="bloco-efeito-simulador">' +
    '<span class="rotulo-efeito">' +
    rotulo +
    "</span>" +
    '<p class="valor-efeito"><span>' +
    antes +
    '%</span><span class="seta-efeito">→</span><span>' +
    depois +
    "%</span></p>" +
    '<span class="variacao-efeito ' +
    classeVariacaoSimulador(variacao, tipo) +
    '">' +
    textoVariacaoSimulador(variacao) +
    "</span>" +
    "</div>"
  );
}

function montarEfeitoSimulador() {
  const resultado = estadoSimulador.resultado;
  const simulou = estadoSimulador.simulou && resultado;
  const clube = obterClubeFoco();
  const linhaBase = obterLinhaClubeFoco();
  const chanceBase = linhaBase.classificacao;
  const riscoBase = estimarRebaixamentoSimulador(linhaBase.posicao);

  let html =
    '<div class="cartao card-efeito-simulador">' +
    '<h2 class="titulo-cartao">Efeito no ' +
    clube.nome +
    "</h2>" +
    '<div class="grade-efeito-simulador">';

  if (simulou) {
    html += blocoEfeitoSimulador(
      "Classificação",
      chanceBase,
      resultado.classificacao,
      "classificacao",
      resultado.classificacao - chanceBase
    );
    html += blocoEfeitoSimulador(
      "Rebaixamento",
      riscoBase,
      resultado.rebaixamento,
      "risco",
      resultado.rebaixamento - riscoBase
    );
  } else {
    html += blocoEfeitoSimulador(
      "Classificação",
      chanceBase,
      null,
      "classificacao",
      0
    );
    html += blocoEfeitoSimulador("Rebaixamento", riscoBase, null, "risco", 0);
  }

  html +=
    "</div>" +
    '<p class="resumo-efeito-simulador">' +
    "<span><strong>Pontos:</strong> " +
    (simulou ? linhaBase.pontos + " → " + resultado.pontos : linhaBase.pontos) +
    "</span>" +
    '<span class="separador-efeito">·</span>' +
    "<span><strong>Posição:</strong> " +
    (simulou
      ? linhaBase.posicao + "º → " + resultado.posicao + "º"
      : linhaBase.posicao + "º") +
    "</span>" +
    "</p>" +
    "</div>";

  return html;
}

function linhaTabelaSimulador(linha) {
  const classes = [];
  const variacao = linha.variacao || 0;

  if (linha.sigla === obterSiglaClube()) {
    classes.push("linha-destaque");
  }
  if (linha.posicao <= 4) {
    classes.push("zona-classificacao");
  }
  if (linha.posicao >= 9) {
    classes.push("zona-rebaixamento");
  }

  let celulaVariacao = '<span class="variacao-neutra">–</span>';
  if (variacao > 0) {
    celulaVariacao =
      '<span class="variacao-positiva">▲' + variacao + "</span>";
  } else if (variacao < 0) {
    celulaVariacao =
      '<span class="variacao-negativa">▼' + Math.abs(variacao) + "</span>";
  }

  return (
    '<tr class="' +
    classes.join(" ") +
    '">' +
    "<td>" +
    linha.posicao +
    "</td>" +
    "<td>" +
    linha.nome +
    "</td>" +
    "<td>" +
    linha.pontos +
    "</td>" +
    '<td class="coluna-variacao">' +
    celulaVariacao +
    "</td>" +
    "</tr>"
  );
}

function linhasVisiveisTabelaSimulador(linhas) {
  const siglaFoco = obterSiglaClube();
  return linhas.filter(function (linha) {
    return linha.posicao <= 4 || linha.posicao === 9 || linha.sigla === siglaFoco;
  });
}

function montarTabelaSimulador() {
  const simulou = estadoSimulador.simulou && estadoSimulador.resultado;
  const linhas = simulou
    ? estadoSimulador.resultado.tabela
    : CLASSIFICACAO.map(function (linha) {
        return {
          posicao: linha.posicao,
          nome: linha.nome,
          sigla: linha.sigla,
          pontos: linha.pontos,
          variacao: 0,
        };
      });
  const linhasVisiveis = linhasVisiveisTabelaSimulador(linhas);
  const titulo = simulou
    ? "Tabela simulada (após rodada 10)"
    : "Tabela atual · Rodada 7";

  return (
    '<div class="cartao card-tabela-simulador">' +
    '<h2 class="titulo-cartao">' +
    titulo +
    "</h2>" +
    '<table class="tabela-simulador">' +
    "<thead><tr><th>#</th><th>Clube</th><th>P</th><th>Var.</th></tr></thead>" +
    "<tbody>" +
    linhasVisiveis.map(linhaTabelaSimulador).join("") +
    "</tbody>" +
    "</table>" +
    '<div class="legenda-zonas">' +
    '<span><span class="ponto ponto-verde"></span>Classificados</span>' +
    '<span><span class="ponto ponto-vermelho"></span>Rebaixamento</span>' +
    "</div>" +
    '<p class="legenda-tabela">P pontos · Var. mudança de posição em relação à tabela atual</p>' +
    '<a href="#ajuda" class="link-roxo">Ver Ajuda</a>' +
    '<p class="nota-estimativa-simulador">Estimativa · 10.000 simulações · não é garantia de resultado.</p>' +
    "</div>"
  );
}

function montarResultadoSimulador() {
  return montarEfeitoSimulador() + montarTabelaSimulador();
}

function telaSimulador() {
  jogosSimuladorAtuais = obterJogosSimulador(obterClubeFoco());
  estadoSimulador = criarEstadoSimulador();

  return (
    '<section class="tela tela-simulador">' +
    '<div class="grade-simulador">' +
    '<div class="banner-simulador" id="banner-simulador" hidden></div>' +
    '<div class="cartao card-simulador">' +
    '<h1 class="titulo-cartao">Monte o cenário</h1>' +
    '<div class="pilulas-cenario" id="atalhos-simulador">' +
    montarAtalhosSimulador() +
    "</div>" +
    '<p class="dica-simulador">Os atalhos aplicam o resultado aos jogos do ' +
    obterClubeFoco().nome +
    " e já recalculam o cenário.</p>" +
    '<div id="jogos-simulador">' +
    montarJogosSimulador() +
    "</div>" +
    '<p class="nota-simulador">Jogos sem placar definido usam a probabilidade do modelo.</p>' +
    '<div class="acoes-simulador">' +
    '<button type="button" class="botao-simular" id="simular-cenario">Simular cenário</button>' +
    '<button type="button" class="botao-limpar" id="limpar-simulador">Limpar</button>' +
    "</div>" +
    "</div>" +
    '<aside class="coluna-simulador" id="resultado-simulador">' +
    montarResultadoSimulador() +
    "</aside>" +
    "</div>" +
    "</section>"
  );
}

function atualizarAtalhosSimulador() {
  document.querySelectorAll("[data-cenario]").forEach(function (botao) {
    botao.classList.toggle("ativa", botao.dataset.cenario === estadoSimulador.modo);
  });
}

function preencherPlacaresSimulador() {
  document.querySelectorAll(".entrada-placar-simulador").forEach(function (input) {
    const indice = Number(input.dataset.jogo);
    const lado = Number(input.dataset.lado);
    input.value = estadoSimulador.placares[indice][lado];
  });
}

function atualizarSimulador() {
  const banner = document.getElementById("banner-simulador");
  if (banner) {
    if (estadoSimulador.simulou) {
      banner.hidden = false;
      banner.innerHTML =
        '<div class="banner-recalculado">' +
        "<strong>✓ Cenário recalculado</strong>" +
        "<span>A tabela e os indicadores foram atualizados com base nos placares definidos. Os itens destacados mudaram.</span>" +
        "</div>";
    } else {
      banner.hidden = true;
      banner.innerHTML = "";
    }
  }

  const resultado = document.getElementById("resultado-simulador");
  if (resultado) {
    resultado.innerHTML = montarResultadoSimulador();
  }

  atualizarAtalhosSimulador();
}

function normalizarPlacarSimulador(placar, jogo) {
  const mandante = placar[0] === "" ? null : Number(placar[0]);
  const visitante = placar[1] === "" ? null : Number(placar[1]);

  if (
    mandante === null ||
    visitante === null ||
    Number.isNaN(mandante) ||
    Number.isNaN(visitante)
  ) {
    return jogo.placarModelo.slice();
  }

  return [mandante, visitante];
}

function atualizarLinhaSimulada(linha, golsPro, golsContra) {
  linha.jogos += 1;
  linha.saldo += golsPro - golsContra;

  if (golsPro > golsContra) {
    linha.pontos += 3;
    linha.vitorias += 1;
  } else if (golsPro === golsContra) {
    linha.pontos += 1;
    linha.empates += 1;
  } else {
    linha.derrotas += 1;
  }
}

function simularTabela(placares) {
  const tabela = CLASSIFICACAO.map(function (linha) {
    return {
      posicao: linha.posicao,
      posicaoBase: linha.posicao,
      nome: linha.nome,
      sigla: linha.sigla,
      pontos: linha.pontos,
      jogos: linha.jogos,
      vitorias: linha.vitorias,
      empates: linha.empates,
      derrotas: linha.derrotas,
      saldo: linha.saldo,
    };
  });
  const mapa = {};
  tabela.forEach(function (linha) {
    mapa[linha.nome] = linha;
  });

  jogosSimuladorAtuais.forEach(function (jogo, indice) {
    const placar = placares[indice];
    const mandante = mapa[jogo.mandante];
    const visitante = mapa[jogo.visitante];

    if (mandante) {
      atualizarLinhaSimulada(mandante, placar[0], placar[1]);
    }
    if (visitante) {
      atualizarLinhaSimulada(visitante, placar[1], placar[0]);
    }
  });

  tabela.sort(function (a, b) {
    return (
      b.pontos - a.pontos ||
      b.vitorias - a.vitorias ||
      b.saldo - a.saldo ||
      a.posicaoBase - b.posicaoBase
    );
  });

  tabela.forEach(function (linha, indice) {
    const novaPosicao = indice + 1;
    linha.posicao = novaPosicao;
    linha.variacao = linha.posicaoBase - novaPosicao;
  });

  return tabela;
}

function placaresIguais(placares, referencia) {
  return placares.every(function (par, indice) {
    return (
      String(par[0]) === String(referencia[indice][0]) &&
      String(par[1]) === String(referencia[indice][1])
    );
  });
}

function estimarClassificacaoSimulador(posicao, pontos) {
  const base = { 1: 99, 2: 88, 3: 82, 4: 57, 5: 45, 6: 34, 7: 24, 8: 14, 9: 6, 10: 3, 11: 1, 12: 0 };
  const chance = base[posicao] !== undefined ? base[posicao] : 0;
  const ajuste = Math.max(0, pontos - 13);
  return Math.max(1, Math.min(99, chance + ajuste));
}

function estimarRebaixamentoSimulador(posicao) {
  const base = { 1: 1, 2: 2, 3: 3, 4: 8, 5: 14, 6: 22, 7: 34, 8: 48, 9: 65, 10: 82, 11: 93, 12: 99 };
  return base[posicao] !== undefined ? base[posicao] : 99;
}

function executarSimulacao() {
  const placares = estadoSimulador.placares.map(function (placar, indice) {
    return normalizarPlacarSimulador(placar, jogosSimuladorAtuais[indice]);
  });
  const tabela = simularTabela(placares);
  const clubeFoco = tabela.find(function (linha) {
    return linha.sigla === obterSiglaClube();
  }) || tabela[0];
  const cenario = CENARIOS_SIMULADOR[estadoSimulador.modo];
  const placaresCenario = cenario
    ? obterPlacaresCenario(estadoSimulador.modo, obterClubeFoco())
    : null;
  const usaCenario =
    cenario &&
    placaresCenario &&
    placaresIguais(estadoSimulador.placares, placaresCenario);
  const usaValoresCenario = usaCenario && clubeFoco.sigla === "GRE";
  const classificacao = usaValoresCenario
    ? cenario.classificacao
    : estimarClassificacaoSimulador(clubeFoco.posicao, clubeFoco.pontos);
  const rebaixamento = usaValoresCenario
    ? cenario.rebaixamento
    : estimarRebaixamentoSimulador(clubeFoco.posicao);

  estadoSimulador.simulou = true;
  estadoSimulador.resultado = {
    tabela: tabela,
    classificacao: classificacao,
    rebaixamento: rebaixamento,
    pontos: clubeFoco.pontos,
    posicao: clubeFoco.posicao,
  };

  atualizarSimulador();
}

function montarPlacarCenario(jogo, golsClube, golsAdversario, clube) {
  if (jogo.mandante === clube.nome) {
    return [golsClube, golsAdversario];
  }
  return [golsAdversario, golsClube];
}

function obterPlacaresCenario(chave, clube) {
  const padroes = {
    vencer: [
      [1, 0],
      [1, 0],
      [1, 0],
    ],
    empatar: [
      [1, 1],
      [1, 1],
      [1, 1],
    ],
    perder: [
      [0, 1],
      [0, 1],
      [0, 1],
    ],
    personalizado: [
      [1, 1],
      [0, 2],
      [0, 1],
    ],
  };
  const padrao = padroes[chave] || padroes.personalizado;
  const indices = [0, 3, 4];
  const placares = jogosSimuladorAtuais.map(function () {
    return [0, 0];
  });

  if (placares[1]) {
    placares[1] = [2, 0];
  }
  if (placares[2]) {
    placares[2] = [1, 0];
  }

  indices.forEach(function (indice, posicao) {
    const jogo = jogosSimuladorAtuais[indice];
    if (!jogo) {
      return;
    }
    placares[indice] = montarPlacarCenario(
      jogo,
      padrao[posicao][0],
      padrao[posicao][1],
      clube
    );
  });

  return placares;
}

function aplicarCenarioSimulador(chave) {
  const cenario = CENARIOS_SIMULADOR[chave];
  if (!cenario) {
    return;
  }

  estadoSimulador.modo = chave;
  estadoSimulador.placares = clonarPlacares(
    obterPlacaresCenario(chave, obterClubeFoco())
  );
  preencherPlacaresSimulador();
  executarSimulacao();
}

function tratarEntradaPlacar(input) {
  const indice = Number(input.dataset.jogo);
  const lado = Number(input.dataset.lado);
  let valor = input.value.replace(/\D/g, "");

  if (valor !== "" && Number(valor) > 9) {
    valor = "9";
  }

  input.value = valor;
  estadoSimulador.placares[indice][lado] = valor;
  estadoSimulador.modo = "personalizado";
  estadoSimulador.simulou = false;
  estadoSimulador.resultado = null;
  atualizarSimulador();
}

function limparSimulador() {
  estadoSimulador = criarEstadoSimulador();
  preencherPlacaresSimulador();
  atualizarSimulador();
}

function ligarEventosSimulador() {
  document.querySelectorAll("[data-cenario]").forEach(function (botao) {
    botao.addEventListener("click", function () {
      aplicarCenarioSimulador(botao.dataset.cenario);
    });
  });

  document
    .querySelectorAll(".entrada-placar-simulador")
    .forEach(function (input) {
      input.addEventListener("input", function () {
        tratarEntradaPlacar(input);
      });
      input.addEventListener("focus", function () {
        input.select();
      });
    });

  const simular = document.getElementById("simular-cenario");
  if (simular) {
    simular.addEventListener("click", executarSimulacao);
  }

  const limpar = document.getElementById("limpar-simulador");
  if (limpar) {
    limpar.addEventListener("click", limparSimulador);
  }
}

function telaAjuda() {
  return (
    '<section class="tela tela-ajuda">' +
    '<button type="button" class="voltar-ajuda" id="voltar-ajuda">← Voltar</button>' +
    '<h1 class="titulo-ajuda">Central de Ajuda</h1>' +
    '<div class="grade-ajuda">' +
    '<div class="coluna-ajuda">' +
    '<div class="cartao card-ajuda">' +
    '<h2 class="titulo-cartao">Como ler a tabela</h2>' +
    '<dl class="lista-como-ler">' +
    '<div class="linha-como-ler"><dt>P</dt><dd>Pontos</dd></div>' +
    '<div class="linha-como-ler"><dt>J</dt><dd>Jogos disputados</dd></div>' +
    '<div class="linha-como-ler"><dt>V / E / D</dt><dd>Vitórias, empates e derrotas</dd></div>' +
    '<div class="linha-como-ler"><dt>SG</dt><dd>Saldo de gols (gols marcados – gols sofridos)</dd></div>' +
    '<div class="linha-como-ler"><dt>Classif.</dt><dd>Chance estimada de se classificar</dd></div>' +
    '<div class="linha-como-ler"><dt>Var.</dt><dd>Mudança de posição no cenário simulado</dd></div>' +
    "</dl>" +
    '<div class="legenda-zonas legendas-ajuda">' +
    '<span><span class="ponto ponto-verde"></span>Zona de classificação</span>' +
    '<span><span class="ponto ponto-vermelho"></span>Zona de rebaixamento</span>' +
    "</div>" +
    "</div>" +
    '<div class="cartao card-ajuda">' +
    '<h2 class="titulo-cartao">Pontuação</h2>' +
    "<p>Vitória: 3 pontos · Empate: 1 ponto · Derrota: 0 ponto</p>" +
    "</div>" +
    "</div>" +
    '<div class="coluna-ajuda">' +
    '<div class="cartao card-ajuda">' +
    '<h2 class="titulo-cartao">Critérios de desempate</h2>' +
    "<p>Em caso de igualdade de pontos, vale a ordem:</p>" +
    '<ol class="lista-criterios">' +
    "<li>Número de vitórias</li>" +
    "<li>Saldo de gols</li>" +
    "<li>Gols marcados</li>" +
    "<li>Confronto direto</li>" +
    "<li>Sorteio</li>" +
    "</ol>" +
    '<p class="fonte-ajuda">Fonte: Regulamento Geral, Art. 00 (exemplo)</p>' +
    "</div>" +
    '<div class="cartao card-ajuda">' +
    '<h2 class="titulo-cartao">Como calculamos as estimativas</h2>' +
    '<span class="selo-estimativa">Estimativa</span>' +
    "<p>As porcentagens vêm de 10.000 simulações do restante do campeonato, com base no desempenho dos clubes. São projeções, não garantias de resultado. Conteúdo informativo, sem relação com apostas.</p>" +
    "</div>" +
    '<div class="cartao card-ajuda card-duvida">' +
    '<h2 class="titulo-cartao">Ficou com dúvida?</h2>' +
    "<p>Use o botão Assistente, no canto inferior da tela, sem sair desta página.</p>" +
    "</div>" +
    "</div>" +
    "</div>" +
    "</section>"
  );
}

function voltarDaAjuda() {
  const destino =
    rotaAnteriorAjuda && rotaAnteriorAjuda !== "ajuda"
      ? rotaAnteriorAjuda
      : "inicio";
  window.location.hash = "#" + (ROTAS.includes(destino) ? destino : "inicio");
}

function normalizarTextoAssistente(texto) {
  return String(texto)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function mensagemInicialAssistente() {
  return {
    tipo: "assistente",
    texto:
      "Olá! Posso resumir jogos, explicar o regulamento e simular cenários, sem você sair desta tela.",
    fonte: "",
  };
}

function obterRespostaAssistente(pergunta) {
  const texto = normalizarTextoAssistente(pergunta);
  const clube = obterClubeFoco();
  const linha = obterLinhaClubeFoco();
  const ultimo = obterUltimoResultadoClube(clube);
  const querUltimoJogo =
    /(ultimo|ultimos).*(jogo|partida)/.test(texto) ||
    /(resum|resuma|resumo).*(jogo|partida)/.test(texto);
  const querCriterios = /criterio|desempate/.test(texto);
  const querCenario =
    /(vence|vencer|vitoria|ganhar|ganha)/.test(texto) &&
    /(3|tres|proxim)/.test(texto);

  if (querUltimoJogo) {
    if (!ultimo) {
      return {
        texto:
          "Ainda não há resultados registrados para o " + clube.nome + ".",
        fonte: "",
      };
    }
    return {
      texto:
        ultimo.mandante +
        " " +
        ultimo.golsMandante +
        " × " +
        ultimo.golsVisitante +
        " " +
        ultimo.visitante +
        " · R" +
        ultimo.rodada +
        "\nÚltimo resultado do " +
        clube.nome +
        " na competição.",
      fonte: "Fonte: súmula oficial FGF (exemplo)",
    };
  }

  if (querCriterios) {
    return {
      texto:
        "1) vitórias, 2) saldo de gols, 3) gols marcados, 4) confronto direto, 5) sorteio.",
      fonte: "Fonte: Regulamento Geral (exemplo)",
    };
  }

  if (querCenario) {
    return {
      texto:
        "Com 3 vitórias, o " +
        clube.nome +
        " chegaria a " +
        (linha.pontos + 9) +
        " pontos e a chance de classificação sobe de " +
        linha.classificacao +
        "% para " +
        Math.min(99, linha.classificacao + 17) +
        "%.",
      fonte: "Fonte: tabela da rodada 7 · Estimativa demonstrativa",
    };
  }

  return {
    texto:
      "Não encontrei essa informação. Posso resumir o último jogo do " +
      clube.nome +
      ", explicar os critérios de desempate ou simular o cenário de três vitórias.",
    fonte: "",
  };
}

function renderizarMensagensAssistente() {
  const container = document.getElementById("assistente-mensagens");
  if (!container) {
    return;
  }

  container.innerHTML = mensagensAssistente
    .map(function (mensagem) {
      const classe =
        mensagem.tipo === "usuario" ? "usuario" : "assistente";
      return (
        '<div class="mensagem-assistente ' +
        classe +
        '">' +
        '<div class="bolha-assistente">' +
        escaparHtml(mensagem.texto).replace(/\n/g, "<br>") +
        "</div>" +
        (mensagem.fonte
          ? '<p class="fonte-assistente">' +
            escaparHtml(mensagem.fonte) +
            "</p>"
          : "") +
        "</div>"
      );
    })
    .join("");

  container.scrollTop = container.scrollHeight;
}

function enviarPerguntaAssistente(pergunta) {
  const texto = String(pergunta || "").trim();
  if (!texto) {
    return;
  }

  mensagensAssistente.push({ tipo: "usuario", texto: texto, fonte: "" });
  const resposta = obterRespostaAssistente(texto);
  mensagensAssistente.push({
    tipo: "assistente",
    texto: resposta.texto,
    fonte: resposta.fonte,
  });

  const entrada = document.getElementById("entrada-assistente");
  if (entrada) {
    entrada.value = "";
  }

  renderizarMensagensAssistente();
}

function abrirAssistente() {
  const painel = document.getElementById("painel-assistente");
  if (!painel) {
    return;
  }

  painel.hidden = false;
  painel.setAttribute("aria-hidden", "false");
  document.body.classList.add("assistente-aberto");
  renderizarMensagensAssistente();

  const entrada = document.getElementById("entrada-assistente");
  if (entrada) {
    window.setTimeout(function () {
      entrada.focus();
    }, 0);
  }
}

function fecharAssistente() {
  const painel = document.getElementById("painel-assistente");
  if (!painel || painel.hidden) {
    return;
  }

  painel.hidden = true;
  painel.setAttribute("aria-hidden", "true");
  document.body.classList.remove("assistente-aberto");
}

function reiniciarAssistente() {
  mensagensAssistente = [mensagemInicialAssistente()];
  renderizarMensagensAssistente();
}

function iniciarAssistente() {
  if (assistenteInicializado) {
    return;
  }

  assistenteInicializado = true;
  reiniciarAssistente();

  const botaoFlutuante = document.getElementById("abrir-assistente");
  if (botaoFlutuante) {
    botaoFlutuante.addEventListener("click", abrirAssistente);
  }

  const formulario = document.getElementById("form-assistente");
  if (formulario) {
    formulario.addEventListener("submit", function (event) {
      event.preventDefault();
      const entrada = document.getElementById("entrada-assistente");
      if (entrada) {
        enviarPerguntaAssistente(entrada.value);
      }
    });
  }

  document
    .querySelectorAll("[data-pergunta-assistente]")
    .forEach(function (botao) {
      botao.addEventListener("click", function () {
        enviarPerguntaAssistente(botao.dataset.perguntaAssistente);
      });
    });

  const painel = document.getElementById("painel-assistente");
  if (painel) {
    painel.addEventListener("click", function (event) {
      if (event.target.closest("[data-fechar-assistente]")) {
        fecharAssistente();
      }
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      fecharAssistente();
    }
  });

  document.addEventListener("click", function (event) {
    const gatilho = event.target.closest("[data-abrir-assistente]");
    if (gatilho) {
      event.preventDefault();
      abrirAssistente();
    }
  });
}

/* Formulários */
function emailValido(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function nomeDoEmail(email) {
  const base = email.split("@")[0].replace(/[._-]+/g, " ").trim();
  if (!base) {
    return "Torcedor";
  }
  return base.charAt(0).toUpperCase() + base.slice(1);
}

function marcarErro(id, mensagem) {
  const input = document.getElementById(id);
  if (!input) {
    return;
  }
  input.closest(".campo").classList.add("erro");
  const erro = document.getElementById("erro-" + id);
  if (erro) {
    erro.textContent = mensagem;
  }
}

function limparErro(id) {
  const input = document.getElementById(id);
  if (!input) {
    return;
  }
  input.closest(".campo").classList.remove("erro");
  const erro = document.getElementById("erro-" + id);
  if (erro) {
    erro.textContent = "";
  }
}

function ligarLimpezaErros() {
  document.querySelectorAll(".campo input").forEach(function (input) {
    input.addEventListener("input", function () {
      limparErro(input.id);
    });
  });
}

function continuarSemCadastro() {
  limparSessao();
  sessionStorage.setItem("convidado", "1");
  sessionStorage.setItem("clube", sortearClube().sigla);
  window.location.hash = "#inicio";
}

function tratarCadastro(event) {
  event.preventDefault();

  ["nome", "email", "senha"].forEach(limparErro);

  const nome = document.getElementById("nome").value.trim();
  const email = document.getElementById("email").value.trim();
  const senha = document.getElementById("senha").value;

  let valido = true;

  if (!nome) {
    marcarErro("nome", "Informe seu nome.");
    valido = false;
  }
  if (!emailValido(email)) {
    marcarErro("email", "E-mail inválido. Exemplo: voce@email.com");
    valido = false;
  }
  if (senha.length < 8) {
    marcarErro("senha", "A senha precisa ter no mínimo 8 caracteres.");
    valido = false;
  }

  if (!valido) {
    return;
  }

  salvarSessao({ nome: nome, email: email }, clubeSelecionadoCadastro);

  const mensagem = document.getElementById("mensagem-cadastro");
  if (mensagem) {
    mensagem.innerHTML =
      '<div class="mensagem-sucesso">' +
      "<strong>✓ Acesso confirmado</strong>" +
      "<span>Abrindo sua página inicial...</span>" +
      "</div>";
  }

  window.setTimeout(function () {
    if (window.location.hash === "#cadastro" || !window.location.hash) {
      window.location.hash = "#inicio";
    }
  }, 1000);
}

function tratarLogin(event) {
  event.preventDefault();

  ["email", "senha"].forEach(limparErro);

  const email = document.getElementById("email").value.trim();
  const senha = document.getElementById("senha").value;

  let valido = true;

  if (!emailValido(email)) {
    marcarErro("email", "E-mail inválido. Exemplo: voce@email.com");
    valido = false;
  }
  if (senha.length < 8) {
    marcarErro("senha", "A senha precisa ter no mínimo 8 caracteres.");
    valido = false;
  }

  if (!valido) {
    return;
  }

  const usuarioAtual = obterUsuario();
  let usuario = usuarioAtual;

  if (!usuarioAtual || usuarioAtual.email !== email) {
    usuario = { nome: nomeDoEmail(email), email: email };
  }

  salvarSessao(usuario, obterSiglaClube());
  window.location.hash = "#inicio";
}

function ligarEventos(rota) {
  if (rota === "cadastro") {
    ligarEventosClubes();
    ligarLimpezaErros();

    const form = document.getElementById("form-cadastro");
    if (form) {
      form.addEventListener("submit", tratarCadastro);
    }

    const continuar = document.getElementById("continuar-sem-cadastro");
    if (continuar) {
      continuar.addEventListener("click", continuarSemCadastro);
    }
  }

  if (rota === "login") {
    ligarLimpezaErros();

    const form = document.getElementById("form-login");
    if (form) {
      form.addEventListener("submit", tratarLogin);
    }

    const continuar = document.getElementById("continuar-sem-cadastro");
    if (continuar) {
      continuar.addEventListener("click", continuarSemCadastro);
    }
  }

  if (rota === "jogos") {
    document
      .querySelectorAll("#pilulas-rodadas .pilula")
      .forEach(function (botao) {
        botao.addEventListener("click", function () {
          rodadaSelecionada = Number(botao.dataset.rodada);
          atualizarJogos();
        });
      });
    ligarBotoesFiltroJogos();
  }

  if (rota === "clubes") {
    document
      .querySelectorAll("#filtros-clubes .pilula")
      .forEach(function (botao) {
        botao.addEventListener("click", function () {
          filtroClubes = botao.dataset.filtroClube;
          atualizarClubes();
        });
      });
  }

  if (rota === "noticias") {
    document
      .querySelectorAll("#filtros-noticias .pilula")
      .forEach(function (botao) {
        botao.addEventListener("click", function () {
          filtroNoticias = botao.dataset.filtroNoticia;
          atualizarNoticias();
        });
      });
  }

  if (rota === "simulador") {
    ligarEventosSimulador();
  }

  if (rota === "ajuda") {
    const voltar = document.getElementById("voltar-ajuda");
    if (voltar) {
      voltar.addEventListener("click", voltarDaAjuda);
    }
  }
}

const TELAS = {
  cadastro: telaCadastro,
  login: telaLogin,
  inicio: telaInicio,
  classificacao: telaClassificacao,
  jogos: telaJogos,
  clubes: telaClubes,
  noticias: telaNoticias,
  simulador: telaSimulador,
  ajuda: telaAjuda,
};

function renderizar() {
  const rota = obterRota();

  if (
    rota === "ajuda" &&
    rotaAtual &&
    rotaAtual !== "ajuda" &&
    !ROTAS_AUTH.includes(rotaAtual)
  ) {
    rotaAnteriorAjuda = rotaAtual;
  }

  fecharAssistente();
  montarCabecalho(rota);
  montarNavegacaoInferior(rota);

  const conteudo = document.getElementById("conteudo");
  conteudo.classList.toggle("conteudo-auth", ROTAS_AUTH.includes(rota));
  conteudo.innerHTML = TELAS[rota]();
  ligarEventos(rota);

  const botaoAssistente = document.getElementById("abrir-assistente");
  botaoAssistente.hidden = ROTAS_AUTH.includes(rota);

  rotaAtual = rota;
  window.scrollTo(0, 0);
}

function tratarReset() {
  limparSessao();
  fecharAssistente();
  reiniciarAssistente();
  history.replaceState(null, "", "#cadastro");
  renderizar();
}

function aoMudarHash() {
  if (window.location.hash === "#reset") {
    tratarReset();
    return;
  }
  renderizar();
}

function iniciar() {
  iniciarAssistente();

  if (window.location.hash === "#reset") {
    tratarReset();
    return;
  }

  if (!window.location.hash) {
    history.replaceState(null, "", "#" + rotaPadrao());
  } else if (!ROTAS.includes(obterRota())) {
    history.replaceState(null, "", "#" + rotaPadrao());
  }

  renderizar();
}

window.addEventListener("hashchange", aoMudarHash);
document.addEventListener("DOMContentLoaded", iniciar);
