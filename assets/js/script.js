let jogosNoCarrinho = []
let jogosNaLista = []
let dadosUsuario = {}
let dadosProdutos = {}
let todosGeneros = ["Todos"]
let jogosNaListaDeDesejos = []


// Carrega um arquivo de um determinado caminho
const loadFile = function(caminhoArquivo, done) {
  var xhr = new XMLHttpRequest()
  xhr.onload = function() {
    return done(this.responseText)
  }
  xhr.open("GET", caminhoArquivo, true)
  xhr.send()
}
  

// Carrega os produtos e dados do usuario e os transforma em objetos js
const carregaJSON = function(JSONFile, userFile, func) {
  console.log("Carregando JSON com os items do site ...");
  loadFile(JSONFile, function(responseText) {
    dadosProdutos = JSON.parse(responseText)
    console.log("OK dados produtos")
    console.log("Carregando dados do usuário ...");
    loadFile(userFile, function(responseText) {
      dadosUsuario = JSON.parse(responseText)
      console.log("OK dados usuario")
      func()
    })
  })
}


// Exibe produtos na interface do usuário
const setup = function() {
  if (localStorage.getItem("Login") == 'true') {
    dadosUsuario.usuario.nome = localStorage.getItem("Nome Usuario")
    dadosUsuario.usuario.senha = localStorage.getItem("Senha Usuario")
    dadosUsuario.usuario.categoriasPref = localStorage.getItem("Preferencia Usuario")
    if (todosGeneros.includes("Sugeridos") == false) {
      todosGeneros.push("Sugeridos")
    }
  }
  
  if (window.location.href != "https://26851ccc-b356-4d36-8620-31408a9c4434-00-1ng2uub4loml3.janeway.replit.dev/secoes/login.html") {
    criaProdutosNoHTML("containerProdutos", dadosProdutos.produtos)
  } else {
    login()  
  }
  
  if (localStorage.getItem("Jogos Comprados") != null) {
    dadosUsuario.usuario.jogosComprados = localStorage.getItem('Jogos Comprados').split(",").map(id => parseInt(id))
  }
}


// Função de inicialização, carrega os arquivos JSON
const init = function(funcao) {
  carregaJSON("/data/data.json", "/data/usuario.json", funcao);
}


// Cria elementos HTML e adiciona ao contêiner especificado
function criaProdutosNoHTML(container, dadosProdutos) {
  let i = 0
  
  if (localStorage.getItem("Login") == 'true') {
    document.getElementById("nome-usuario").textContent = dadosUsuario.usuario.nome
  }
  
  for (produto of dadosProdutos) {
    if (todosGeneros.includes(produto.genero) == false) {
      todosGeneros.push(produto.genero)
    }
  }

  // Remove todos os elementos filhos do contêiner
  let containerProdutos = document.getElementById(container)
  child = containerProdutos.lastElementChild
  
  while (child) {
    containerProdutos.removeChild(child)
    child = containerProdutos.lastElementChild
  }
  
  let divPesquisarFiltragem = document.createElement('div')
  divPesquisarFiltragem['className'] = "container-pesquisar-filtragem"
  containerProdutos.appendChild(divPesquisarFiltragem)

  let divBotaoPesquisar = document.createElement('div')
  divBotaoPesquisar['className'] = "container-botoes-filtragem"
  divPesquisarFiltragem.appendChild(divBotaoPesquisar)

  let divPesquisar = document.createElement('div')
  divPesquisar['className'] = "pesquisar-container"
  divBotaoPesquisar.appendChild(divPesquisar)

  let imgPesquisar = document.createElement('img')
  imgPesquisar['className'] = "lupa-pesquisar"
  imgPesquisar['src'] = "assets/images/lupa-pesquisar.png"
  imgPesquisar.onclick = pesquisar
  divPesquisar.appendChild(imgPesquisar)

  let inputPesquisar = document.createElement('input')
  inputPesquisar['className'] = "pesquisar-input"
  inputPesquisar['placeholder'] = "Pesquisar loja"
  divPesquisar.appendChild(inputPesquisar)

  let divBotaoResponsivo = document.createElement('div')
  divBotaoResponsivo['className'] = "botao-responsivo-filtrar-genero" 
  divBotaoResponsivo.onclick = toggleGenero
  divBotaoPesquisar.appendChild(divBotaoResponsivo)

  let botaoDescer = document.createElement('img')
  botaoDescer.src = "assets/images/flecha-baixo.png"
  botaoDescer['className'] = "seta-descer-responsivo"
  botaoDescer['id'] = "seta-baixo"
  divBotaoResponsivo.appendChild(botaoDescer)

  for (genero of todosGeneros) {
    let divButtonFiltragem = document.createElement('div')
    divButtonFiltragem['className'] = "container-botao-filtrar"
    divBotaoResponsivo.appendChild(divButtonFiltragem)

    let buttonFiltragem = document.createElement('button')
    buttonFiltragem['className'] = "botao-filtrar-genero"   
    buttonFiltragem.onclick = mostraCategoria
    buttonFiltragem.textContent = genero
    divButtonFiltragem.appendChild(buttonFiltragem) 
  }

  // Adiciona um cabeçalho a cada 10 produtos
  let contador = 0

  for (produto of dadosProdutos) {
    if (contador % 10 == 0) {
      let divCabecalhoProduto = document.createElement('div')
      divCabecalhoProduto['className'] = "container-produto-cabecalho"
      containerProdutos.appendChild(divCabecalhoProduto)

      let pGenero = document.createElement('p')
      pGenero['className'] = "genero-produto-texto"
      pGenero.textContent = `Jogos de ${produto.genero} >`
      divCabecalhoProduto.appendChild(pGenero)

      let divBotoes = document.createElement('div')
      divBotoes['className'] = "container-botoes-passar"
      divCabecalhoProduto.appendChild(divBotoes)

      let botaoPassarParaEsquerda = document.createElement('button')
      botaoPassarParaEsquerda['className'] = "botao-passar-para-esquerda"
      botaoPassarParaEsquerda.onclick = irParaEsquerdaSecaoDeJogos
      botaoPassarParaEsquerda.textContent = "<"
      botaoPassarParaEsquerda['id'] = `container${i}`
      divBotoes.appendChild(botaoPassarParaEsquerda)

      let botaoPassarParaDireita = document.createElement('button')
      botaoPassarParaDireita['className'] = "botao-passar-para-direita"
      botaoPassarParaDireita.onclick = irParaDireitaSecaoDeJogos
      botaoPassarParaDireita.textContent = ">"
      botaoPassarParaDireita['id'] = `container${i}`
      divBotoes.appendChild(botaoPassarParaDireita)

      var row = document.createElement('div')
      row['className'] = `carrossel-container`
      row['id'] = `container${i}`
      containerProdutos.appendChild(row);
      i++
    }

    // Adiciona um contêiner para os jogos a cada 5 produtos
    if (contador % 5 == 0) {
      var containerJogosParaCarrossel = document.createElement('div')
      containerJogosParaCarrossel['className'] = "carrossel-jogos"
      row.appendChild(containerJogosParaCarrossel)
    }

    let novaDiv = document.createElement('div')
    novaDiv['className'] = "produto-container"
    novaDiv['id'] = produto.id
    novaDiv.onclick = mostrarJogoIndividual
    containerJogosParaCarrossel.appendChild(novaDiv);

    let divImg = document.createElement('div')
    divImg['className'] = "imagem-container"
    novaDiv.appendChild(divImg);

    let img = document.createElement('img')
    img['src'] = produto.img
    img['className'] = "imagem-produto"
    img['alt'] = `Imagem do jogo ${produto.titulo}`
    divImg.appendChild(img)

    let tipo = document.createElement('p')
    tipo['className'] = "tipo-produto"
    tipo.textContent = produto.tipo
    novaDiv.appendChild(tipo)

    let nH1 = document.createElement('h1');
    nH1['className'] = "titulo-produto"
    nH1.textContent = produto.titulo
    novaDiv.appendChild(nH1)


    let pPreco = document.createElement('p')
    pPreco['className'] = "preco-produto"
    if (produto.valor != 'Gratuito') pPreco.textContent = `R$ ${produto.valor}`
    else pPreco.textContent = 'Gratuito'
    novaDiv.appendChild(pPreco)

    contador++
  }
}


// Mostra o jogo selecionado
function mostrarJogoIndividual() {
  let jogoSelecionado = this.id
  let containerProdutos = document.getElementById('containerProdutos')
  containerProdutos.innerHTML = ""
  window.pageYOffset

  for (produto of dadosProdutos.produtos) {
    if (jogoSelecionado == produto.id) {
      let divProduto = document.createElement('div')
      divProduto['className'] = "container-produto-individual"
      containerProdutos.appendChild(divProduto)

      let divEsquerda = document.createElement('div')
      divEsquerda['className'] = "container-esquerda-individual"
      divProduto.appendChild(divEsquerda)

      let nH1 = document.createElement('h1')
      nH1['className'] = "titulo-produto-individual"
      nH1.textContent = produto.titulo
      divEsquerda.appendChild(nH1)

      let imgCarrossel = document.createElement('img')
      imgCarrossel['className'] = "imagem-carrossel-jogo-individual"
      imgCarrossel['src'] = produto.images_jogo[0]
      divEsquerda.appendChild(imgCarrossel)


      let pDescricao = document.createElement('p')
      pDescricao['className'] = "descricao-individual"
      pDescricao.textContent = produto.descricao
      divEsquerda.appendChild(pDescricao)

      let divGenero = document.createElement('div')
      divGenero['className'] = "container-genero-individual"
      divEsquerda.appendChild(divGenero)

      let pGenero = document.createElement('p')
      pGenero['className'] = "genero-individual"
      pGenero.textContent = "Gênero"
      divGenero.appendChild(pGenero)

      let pGeneroTexto = document.createElement('p')
      pGeneroTexto['className'] = "genero-texto-individual"
      pGeneroTexto.textContent = produto.genero
      divGenero.appendChild(pGeneroTexto)

      let divDireita = document.createElement('div')
      divDireita['className'] = "container-direita-individual"
      divProduto.appendChild(divDireita)

      let img = document.createElement('img')
      img['src'] = produto.img_individual
      img['className'] = "imagem-produto-individual"
      divDireita.appendChild(img)

      if (produto.faixa_etaria != false) {
        let divIdade = document.createElement('div')
        divIdade['className'] = "container-faixa-etaria-individual"
        divDireita.appendChild(divIdade)

        let imgIdade = document.createElement('img')
        imgIdade['className'] = "imagem-faixa-etaria"
        if (produto.faixa_etaria == "Livre") imgIdade['src'] = "https://cdn1.epicgames.com/gameRating/gameRating/ClassInd_L_192_192x192-aa1269028601dc012f85035c1d7d7051"
        if (produto.faixa_etaria == 10) imgIdade['src'] = "https://cdn1.epicgames.com/gameRating/gameRating/ClassInd_10_192_192x192-a212678a1fe969ab23f35930abfb75c1"
        if (produto.faixa_etaria == 12) imgIdade['src'] = "https://cdn1.epicgames.com/gameRating/gameRating/ClassInd_12_192_192x192-74a171f6c8e7f9ee5d7583241d68d081"
        if (produto.faixa_etaria == 14) imgIdade['src'] = "https://cdn1.epicgames.com/gameRating/gameRating/ClassInd_14_192_192x192-57d9ea8adad94d2c39355abf7b8e06f8"
        if (produto.faixa_etaria == 16) imgIdade['src'] = "https://cdn1.epicgames.com/gameRating/gameRating/ClassInd_16_192_192x192-2f18cedc4f4d1a6fbb263bfd2f2d5752"
        if (produto.faixa_etaria == 18) imgIdade['src'] = "https://cdn1.epicgames.com/gameRating/gameRating/ClassInd_18_192_192x192-579237c0ed5ee0dbbe98a8c460592571"
        divIdade.appendChild(imgIdade)

        let idade = document.createElement('p')
        idade['className'] = "faixa-etaria-individual"
        if (produto.faixa_etaria != 'Livre') idade.textContent = `${produto.faixa_etaria} anos`
        else idade.textContent = 'Livre'
        divIdade.appendChild(idade)
      }

      let divTipo = document.createElement('div')
      divTipo['className'] = "container-tipo-produto-individual"
      divDireita.appendChild(divTipo)

      let tipo = document.createElement('p')
      tipo['className'] = "tipo-produto-individual"
      tipo.textContent = produto.tipo
      divTipo.appendChild(tipo)

      let pPreco = document.createElement('p')
      pPreco['className'] = "preco-produto-individual"
      if (produto.valor != 'Gratuito') pPreco.textContent = `R$ ${produto.valor}`
      else pPreco.textContent = 'Gratuito'
      divDireita.appendChild(pPreco)

      let buttonAdicionarCarrinho = document.createElement('button')
      buttonAdicionarCarrinho['id'] = produto.id
      if (jogosNoCarrinho.length > 0) {
        for (el of jogosNoCarrinho) {
          if (el == produto) {
            buttonAdicionarCarrinho.textContent = "Jogo no Carrinho"
            buttonAdicionarCarrinho['className'] = "botao-adicionar-carrinho-usado"
          }
        }
      }
      if (buttonAdicionarCarrinho.textContent != "Jogo no Carrinho") {
        buttonAdicionarCarrinho.textContent = "Adicionar ao Carrinho"
        buttonAdicionarCarrinho['className'] = "botao-adicionar-carrinho"
        buttonAdicionarCarrinho.onclick = adicionarCarrinho
      }
      for (id of dadosUsuario.usuario.jogosComprados) {
        if (id == produto.id) {
          buttonAdicionarCarrinho.textContent = "Jogo Comprado"
          buttonAdicionarCarrinho['className'] = "botao-adicionar-carrinho-usado"
        }
      }
      
      divDireita.appendChild(buttonAdicionarCarrinho)



      let buttonAdicionarListaDeDesejos = document.createElement('button')
      buttonAdicionarListaDeDesejos['id'] = produto.id
      if (jogosNaListaDeDesejos.length > 0) {
        for (let el = 0; el < jogosNaListaDeDesejos.length; el++) {
          if (jogosNaListaDeDesejos[el] == produto) {
            buttonAdicionarListaDeDesejos.textContent = "Jogo na Lista de Desejos"
            buttonAdicionarListaDeDesejos['className'] = "botao-adicionar-lista-desejo-usado"
          }
        }
      }
      if (buttonAdicionarListaDeDesejos.textContent != "Jogo na Lista de Desejos") {
        buttonAdicionarListaDeDesejos.textContent = "Adicionar à Lista de Desejos"
        buttonAdicionarListaDeDesejos['className'] = "botao-adicionar-lista-desejo"
      }
      buttonAdicionarListaDeDesejos.onclick = adicionarListaDeDesejos
      divDireita.appendChild(buttonAdicionarListaDeDesejos)
      

      let divEditora = document.createElement('div')
      divEditora['className'] = "container-editora-individual"
      divDireita.appendChild(divEditora)

      let pEditora = document.createElement('p')
      pEditora['className'] = "editora-individual"
      pEditora.textContent = "Editora"
      divEditora.appendChild(pEditora)

      let pEditoraTexto = document.createElement('p')
      pEditoraTexto['className'] = "editora-texto-individual"
      pEditoraTexto.textContent = produto.editora
      divEditora.appendChild(pEditoraTexto)
    }
  }
}


// Mostra os jogos no carrinho
function mostrarCarrinho() {
  let containerProdutos = document.getElementById('containerProdutos')
  containerProdutos.innerHTML = ""

  let h1Carrinho = document.createElement('h1')
  h1Carrinho['className'] = "carrinho-texto"
  h1Carrinho.textContent = "Meu Carrinho"
  containerProdutos.appendChild(h1Carrinho)

  if (jogosNoCarrinho.length > 0) {
    var divContainer = document.createElement('div')
    divContainer['className'] = "container-carrinho"
    containerProdutos.appendChild(divContainer)

    var divContainerProduto = document.createElement('div')
    divContainerProduto['className'] = "container-jogos-carrinho"
    divContainer.appendChild(divContainerProduto)

    for (jogo of jogosNoCarrinho) {

      let divProdutos = document.createElement('div')
      divProdutos['className'] = "produto-container-carrinho"
      divContainerProduto.appendChild(divProdutos)

      let novaDiv = document.createElement('div')
      novaDiv['className'] = "jogo-container-carrinho"
      novaDiv['id'] = jogo.id
      divProdutos.appendChild(novaDiv)

      let divJogo = document.createElement('div')
      divJogo['className'] = "container-info-carrinho-total"
      novaDiv.appendChild(divJogo)

      let divImg = document.createElement('div')
      divImg['className'] = "imagem-container-carrinho"
      divJogo.appendChild(divImg)

      let img = document.createElement('img')
      img['className'] = "imagem-jogo-carrinho"
      img['src'] = jogo.img
      divImg.appendChild(img)

      let divInfo = document.createElement('div')
      divInfo['className'] = "container-info-jogo-carrinho"
      divJogo.appendChild(divInfo)

      let divTipo = document.createElement('div')
      divTipo['className'] = "container-tipo-produto-carrinho"
      divInfo.appendChild(divTipo)

      let tipo = document.createElement('p')
      tipo['className'] = "tipo-produto-carrinho"
      tipo.textContent = jogo.tipo
      divTipo.appendChild(tipo)

      let pTitulo = document.createElement('p')
      pTitulo['className'] = "titulo-jogo-carrinho"
      pTitulo.textContent = jogo.titulo
      divInfo.appendChild(pTitulo)

      if (jogo.faixa_etaria != false) {

        let divIdade = document.createElement('div')
        divIdade['className'] = "container-faixa-etaria-individual"
        divInfo.appendChild(divIdade)

        let imgIdade = document.createElement('img')
        imgIdade['className'] = "imagem-faixa-etaria"
        if (jogo.faixa_etaria == "Livre") imgIdade['src'] = "https://cdn1.epicgames.com/gameRating/gameRating/ClassInd_L_192_192x192-aa1269028601dc012f85035c1d7d7051"
        if (jogo.faixa_etaria == 10) imgIdade['src'] = "https://cdn1.epicgames.com/gameRating/gameRating/ClassInd_10_192_192x192-a212678a1fe969ab23f35930abfb75c1"
        if (jogo.faixa_etaria == 12) imgIdade['src'] = "https://cdn1.epicgames.com/gameRating/gameRating/ClassInd_12_192_192x192-74a171f6c8e7f9ee5d7583241d68d081"
        if (jogo.faixa_etaria == 14) imgIdade['src'] = "https://cdn1.epicgames.com/gameRating/gameRating/ClassInd_14_192_192x192-57d9ea8adad94d2c39355abf7b8e06f8"
        if (jogo.faixa_etaria == 16) imgIdade['src'] = "https://cdn1.epicgames.com/gameRating/gameRating/ClassInd_16_192_192x192-2f18cedc4f4d1a6fbb263bfd2f2d5752"
        if (jogo.faixa_etaria == 18) imgIdade['src'] = "https://cdn1.epicgames.com/gameRating/gameRating/ClassInd_18_192_192x192-579237c0ed5ee0dbbe98a8c460592571"
        divIdade.appendChild(imgIdade)

        let idade = document.createElement('p')
        idade['className'] = "faixa-etaria-individual"
        if (jogo.faixa_etaria != 'Livre') idade.textContent = `${jogo.faixa_etaria} anos`
        else idade.textContent = 'Livre'
        divIdade.appendChild(idade)

      }

      let divPrecoRemove = document.createElement('div')
      divPrecoRemove['className'] = "container-preco-carrinho"
      divProdutos.appendChild(divPrecoRemove)

      let pPreco = document.createElement('p')
      pPreco['className'] = "preco-produto-carrinho"
      if (jogo.valor != 'Gratuito') pPreco.textContent = `R$ ${jogo.valor}`
      else pPreco.textContent = 'Gratuito'
      divPrecoRemove.appendChild(pPreco)

      let divListaDesejoRemove = document.createElement('div')
      divListaDesejoRemove['className'] = "container-remover-lista-desejo"
      divPrecoRemove.appendChild(divListaDesejoRemove)

      let pListaDesejo = document.createElement('p')
      pListaDesejo['className'] = "lista-desejo-carrinho"
      pListaDesejo['id'] = jogo.id
      pListaDesejo.textContent = "Mover para a Lista de Desejos"
      pListaDesejo.onclick = moverParaListaDesejo
      divListaDesejoRemove.appendChild(pListaDesejo)

      let pRemover = document.createElement('p')
      pRemover['className'] = "remover-carrinho"
      pRemover['id'] = jogo.id
      pRemover.onclick = removerJogoCarrinho
      pRemover.textContent = "Remover"
      divListaDesejoRemove.appendChild(pRemover)
    }

    let divPrecoFinal = document.createElement('div')
    divPrecoFinal['className'] = "container-preco-final-carrinho"
    divContainer.appendChild(divPrecoFinal)

    let pResumo = document.createElement('p')
    pResumo['className'] = "texto-resumo-jogos-carrinho"
    pResumo.textContent = "Resumo de jogos e aplicativos"
    divPrecoFinal.appendChild(pResumo)

    let divPrecoTotal = document.createElement('div')
    divPrecoTotal['className'] = "container-preco-total"
    divPrecoFinal.appendChild(divPrecoTotal)

    let textoPreco = document.createElement('p')
    textoPreco['className'] = "texto-preco-carrinho"
    textoPreco.textContent = "Preço"
    divPrecoTotal.appendChild(textoPreco)

    let pPrecoTotal = document.createElement('p')
    pPrecoTotal['className'] = "preco-total-carrinho"
    pPrecoTotal.textContent = precoCarrinhoTotal(jogosNoCarrinho)
    divPrecoTotal.appendChild(pPrecoTotal)

    let divImposto = document.createElement('div')
    divImposto['className'] = "container-imposto-carrinho"
    divPrecoFinal.appendChild(divImposto)

    let textoImposto = document.createElement('p')
    textoImposto['className'] = "texto-imposto-carrinho"
    textoImposto.textContent = "Imposto"
    divImposto.appendChild(textoImposto)

    let pImposto = document.createElement('p')
    pImposto['className'] = "imposto-carrinho"
    pImposto.textContent = "Calculado ao finalizar"
    divImposto.appendChild(pImposto)

    let divSubTotal = document.createElement('div')
    divSubTotal['className'] = "container-sub-total-carrinho"
    divPrecoFinal.appendChild(divSubTotal)

    let textoSubTotal = document.createElement('p')
    textoSubTotal['className'] = "texto-sub-total-carrinho"
    textoSubTotal.textContent = "Subtotal"
    divSubTotal.appendChild(textoSubTotal)

    let pSubTotal = document.createElement('p')
    pSubTotal['className'] = "sub-total-carrinho"
    pSubTotal.textContent = precoCarrinhoTotal(jogosNoCarrinho)
    divSubTotal.appendChild(pSubTotal)

    let buttonComprar = document.createElement('button')
    buttonComprar['className'] = "botao-comprar-carrinho"
    buttonComprar.onclick = finalizarCompra
    buttonComprar.textContent = "FINALIZAR COMPRA"
    divPrecoFinal.appendChild(buttonComprar)

  } else {

    // Carrinho vazio
    let divVazio = document.createElement('div')
    divVazio['className'] = "container-carrinho-vazio"
    containerProdutos.appendChild(divVazio)

    let imgVazio = document.createElement('img')
    imgVazio['className'] = "imagem-carrinho-vazio"
    imgVazio['src'] = "https://i.ibb.co/gvxXqnP/carrinho-vazio.png"
    divVazio.appendChild(imgVazio)

    let h2Vazio = document.createElement('h2')
    h2Vazio['className'] = "texto-carrinho-vazio"
    h2Vazio.textContent = "Seu carrinho está vazio."
    divVazio.appendChild(h2Vazio)

    let pVazio = document.createElement('p')
    pVazio['className'] = "link-carrinho-vazio"
    pVazio.textContent = "Comprar Jogos e Aplicativos"
    pVazio.onclick = setup
    divVazio.appendChild(pVazio)

  }
}


// Calcula o valor dos jogos no carrinho
function precoCarrinhoTotal(array) {
  let acumulador = 0
  for (el of array) {
    if (isNaN(el.valor) == false) {
      acumulador = acumulador + el.valor
    }
  }
  if (acumulador == 0) {
    return "Gratuito"
  } else {
    return `R$ ${((acumulador * 100).toFixed(2)) / 100}`
  }
}


// Move o jogo do carrinho para lista de desejo
function moverParaListaDesejo () {
  let id = this.id
  for (jogo of jogosNoCarrinho) {
    if (jogo.id == id) {
      let indice = jogosNoCarrinho.indexOf(jogo)
      jogosNoCarrinho.splice(indice, 1)
      if (jogosNaListaDeDesejos.includes(jogo) == false) {
        jogosNaListaDeDesejos.push(jogo)
      }
    }
  }
  mostrarCarrinho()
}


// Adiciona o jogo ao carrinho
function adicionarCarrinho() {
  for (produto of dadosProdutos.produtos) {
    if (this.id == produto.id) {
      if (jogosNoCarrinho.includes(produto) == false) {
        jogosNoCarrinho.push(produto)
      }
    }
  }
  if (document.querySelector(".botao-adicionar-carrinho")) {
    let botaoAdicionar = document.querySelector(".botao-adicionar-carrinho")
    if (botaoAdicionar.textContent != "Jogo no Carrinho") {
      botaoAdicionar.textContent = "Jogo no Carrinho"
      botaoAdicionar['className'] = "botao-adicionar-carrinho-usado"
    }
  }
}


// Remove jogos do carrinho
function removerJogoCarrinho() {
  let id = this.id
  for (jogo of jogosNoCarrinho) {
    if (jogo.id == id) {
      let indice = jogosNoCarrinho.indexOf(jogo)
      jogosNoCarrinho.splice(indice, 1)
    }
  }
  mostrarCarrinho()
}


// Finaliza a compra no carrinho
function finalizarCompra() {
  if (dadosUsuario.usuario.jogosComprados == null) {
    dadosUsuario.usuario.jogosComprados = []
  }
  let containerProdutos = document.getElementById("containerProdutos")
  if (dadosUsuario.usuario.nome == "") {
    window.location.href = "https://26851ccc-b356-4d36-8620-31408a9c4434-00-1ng2uub4loml3.janeway.replit.dev/secoes/login.html"
  } 
  else {
    containerProdutos.innerHTML = ""
    for (jogo of jogosNoCarrinho) {
      dadosUsuario.usuario.jogosComprados.push(jogo.id)
      console.log(dadosUsuario.usuario.jogosComprados)
      localStorage.setItem("Jogos Comprados", dadosUsuario.usuario.jogosComprados)
    }
    jogosNoCarrinho = []
    
    let h1Thanks = document.createElement('h1') 
    h1Thanks['className'] = "agradecimento-compra"
    h1Thanks.textContent = "AGRADECEMOS PELA COMPRA"
    containerProdutos.appendChild(h1Thanks)

    let pThanks = document.createElement('p')
    pThanks['className'] = "continuar-compra"
    pThanks.textContent = "Continuar Comprando"
    pThanks.onclick = setup
    containerProdutos.appendChild(pThanks)
  }
}


// Mostra a lista de desejos
function mostrarListaDeDesejos() {
  let containerProdutos = document.getElementById('containerProdutos')
  containerProdutos.innerHTML = ""

  let h1ListaDeDesejo = document.createElement('h1')
  h1ListaDeDesejo['className'] = "lista-desejo-texto"
  h1ListaDeDesejo.textContent = "Minha Lista de Desejos"
  containerProdutos.appendChild(h1ListaDeDesejo)

  if (jogosNaListaDeDesejos.length > 0) {
  
    var divContainer = document.createElement('div')
    divContainer['className'] = "container-lista-desejo"
    containerProdutos.appendChild(divContainer)

    var divContainerProduto = document.createElement('div')
    divContainerProduto['className'] = "container-jogos-lista-desejo"
    divContainer.appendChild(divContainerProduto)

    for (jogo of jogosNaListaDeDesejos) {

      let divProdutos = document.createElement('div')
      divProdutos['className'] = "produto-container-lista-desejo"
      divContainerProduto.appendChild(divProdutos)

      let novaDiv = document.createElement('div')
      novaDiv['className'] = "jogo-container-lista-desejo"
      novaDiv['id'] = jogo.id
      divProdutos.appendChild(novaDiv)

      let divJogo = document.createElement('div')
      divJogo['className'] = "container-info-lista-desejo-total"
      novaDiv.appendChild(divJogo)

      let divImg = document.createElement('div')
      divImg['className'] = "imagem-container-lista-desejo"
      divJogo.appendChild(divImg)

      let img = document.createElement('img')
      img['className'] = "imagem-jogo-lista-desejo"
      img['src'] = jogo.img
      divImg.appendChild(img)

      let divInfo = document.createElement('div')
      divInfo['className'] = "container-info-jogo-lista-desejo"
      divJogo.appendChild(divInfo)

      let divTipo = document.createElement('div')
      divTipo['className'] = "container-tipo-produto-lista-desejo"
      divInfo.appendChild(divTipo)

      let tipo = document.createElement('p')
      tipo['className'] = "tipo-produto-lista-desejo"
      tipo.textContent = jogo.tipo
      divTipo.appendChild(tipo)

      let pTitulo = document.createElement('p')
      pTitulo['className'] = "titulo-jogo-lista-desejo"
      pTitulo.textContent = jogo.titulo
      divInfo.appendChild(pTitulo)

      if (jogo.faixa_etaria != false) {

        let divIdade = document.createElement('div')
        divIdade['className'] = "container-faixa-etaria-individual"
        divInfo.appendChild(divIdade)

        let imgIdade = document.createElement('img')
        imgIdade['className'] = "imagem-faixa-etaria"
        if (jogo.faixa_etaria == "Livre") imgIdade['src'] = "https://cdn1.epicgames.com/gameRating/gameRating/ClassInd_L_192_192x192-aa1269028601dc012f85035c1d7d7051"
        if (jogo.faixa_etaria == 10) imgIdade['src'] = "https://cdn1.epicgames.com/gameRating/gameRating/ClassInd_10_192_192x192-a212678a1fe969ab23f35930abfb75c1"
        if (jogo.faixa_etaria == 12) imgIdade['src'] = "https://cdn1.epicgames.com/gameRating/gameRating/ClassInd_12_192_192x192-74a171f6c8e7f9ee5d7583241d68d081"
        if (jogo.faixa_etaria == 14) imgIdade['src'] = "https://cdn1.epicgames.com/gameRating/gameRating/ClassInd_14_192_192x192-57d9ea8adad94d2c39355abf7b8e06f8"
        if (jogo.faixa_etaria == 16) imgIdade['src'] = "https://cdn1.epicgames.com/gameRating/gameRating/ClassInd_16_192_192x192-2f18cedc4f4d1a6fbb263bfd2f2d5752"
        if (jogo.faixa_etaria == 18) imgIdade['src'] = "https://cdn1.epicgames.com/gameRating/gameRating/ClassInd_18_192_192x192-579237c0ed5ee0dbbe98a8c460592571"
        divIdade.appendChild(imgIdade)
      
        let idade = document.createElement('p')
        idade['className'] = "faixa-etaria-individual"
        if (jogo.faixa_etaria != 'Livre') idade.textContent = `${jogo.faixa_etaria} anos`
        else idade.textContent = 'Livre'
        divIdade.appendChild(idade)
      }

      let divPrecoRemove = document.createElement('div')
      divPrecoRemove['className'] = "container-preco-lista-desejo"
      divProdutos.appendChild(divPrecoRemove)

      let pPreco = document.createElement('p')
      pPreco['className'] = "preco-produto-lista-desejo"
      if (jogo.valor != 'Gratuito') pPreco.textContent = `R$ ${jogo.valor}`
      else pPreco.textContent = 'Gratuito'
      divPrecoRemove.appendChild(pPreco)

      let divCarrinhoRemove = document.createElement('div')
      divCarrinhoRemove['className'] = "container-remover-carrinho"
      divPrecoRemove.appendChild(divCarrinhoRemove)

      let divListaCarrinho = document.createElement('div')
      divListaCarrinho['className'] = "container-remover-carrinho"
      divPrecoRemove.appendChild(divListaCarrinho)

      let pListaDesejo = document.createElement('p')
      pListaDesejo['className'] = "carrinho-lista-desejo"
      pListaDesejo['id'] = jogo.id
      pListaDesejo.textContent = "Mover para o Carrinho"
      pListaDesejo.onclick = moverParaCarrinho
      divListaCarrinho.appendChild(pListaDesejo)

      let pRemover = document.createElement('p')
      pRemover['className'] = "remover-lista-desejo"
      pRemover['id'] = jogo.id
      pRemover.onclick = removerJogoListaDeDesejos
      pRemover.textContent = "Remover"
      divListaCarrinho.appendChild(pRemover)   
    }
  } else {

    // Lista de Desejo Vazia
    let divVazio = document.createElement('div')
    divVazio['className'] = "container-lista-desejo-vazia"
    containerProdutos.appendChild(divVazio)

    let imgVazio = document.createElement('img')
    imgVazio['className'] = "imagem-lista-desejo-vazia"
    imgVazio['src'] = "assets/images/lista-desejos-vazio.png"
    divVazio.appendChild(imgVazio)

    let h2Vazio = document.createElement('h2')
    h2Vazio['className'] = "texto-lista-desejo-vazia"
    h2Vazio.textContent = "Você ainda não adicionou nada à sua lista de desejos."
    divVazio.appendChild(h2Vazio)

    let pVazio = document.createElement('p')
    pVazio['className'] = "link-lista-desejo-vazia"
    pVazio.textContent = "Comprar Jogos e Aplicativos"
    pVazio.onclick = setup
    divVazio.appendChild(pVazio)
  }
}


// Move o jogo da lista de desejo para o carrinho
function moverParaCarrinho () {
  let id = this.id
  for (jogo of jogosNaListaDeDesejos) {
    if (jogo.id == id) {
      let indice = jogosNaListaDeDesejos.indexOf(jogo)
      jogosNaListaDeDesejos.splice(indice, 1)
      if (jogosNoCarrinho.includes(jogo) == false) {
        jogosNoCarrinho.push(jogo)
      }
    }
  }
  mostrarListaDeDesejos()
}


// Adiciona jogo à lista de desejos
function adicionarListaDeDesejos () {
  for (produto of dadosProdutos.produtos) {
    if (this.id == produto.id) {
      if (jogosNaListaDeDesejos.includes(produto) == false) {
        jogosNaListaDeDesejos.push(produto)
      }
    }
  }
  if (document.querySelector(".botao-adicionar-lista-desejo")) {
    let botaoAdicionar = document.querySelector(".botao-adicionar-lista-desejo")
    if (botaoAdicionar.textContent != "Jogo na Lista de Desejo") {
      botaoAdicionar.textContent = "Jogo na Lista de Desejo"
      botaoAdicionar['className'] = "botao-adicionar-lista-desejo-usado"
    }
  }
}


// Remove jogo da lista de desejos
function removerJogoListaDeDesejos() {
  let id = this.id
  for (jogo of jogosNaListaDeDesejos) {
    if (jogo.id == id) {
      let indice = jogosNaListaDeDesejos.indexOf(jogo)
      jogosNaListaDeDesejos.splice(indice, 1)
    }
  }
  mostrarListaDeDesejos()
}


// Mostra os jogos pesquisados no HTML
function jogosPesquisados(container, dados) {
  let contador = 0
  let containerProdutos = document.getElementById(container)
  containerProdutos.innerHTML = ""

  let divPesquisarFiltragem = document.createElement('div')
  divPesquisarFiltragem['className'] = "container-pesquisar-filtragem"
  containerProdutos.appendChild(divPesquisarFiltragem)

  let divBotaoPesquisar = document.createElement('div')
  divBotaoPesquisar['className'] = "container-botoes-filtragem"
  divPesquisarFiltragem.appendChild(divBotaoPesquisar)

  let divPesquisar = document.createElement('div')
  divPesquisar['className'] = "pesquisar-container"
  divBotaoPesquisar.appendChild(divPesquisar)

  let imgPesquisar = document.createElement('img')
  imgPesquisar['className'] = "lupa-pesquisar"
  imgPesquisar['src'] = "assets/images/lupa-pesquisar.png"
  imgPesquisar.onclick = pesquisar
  divPesquisar.appendChild(imgPesquisar)

  let inputPesquisar = document.createElement('input')
  inputPesquisar['className'] = "pesquisar-input"
  inputPesquisar['placeholder'] = "Pesquisar loja"
  divPesquisar.appendChild(inputPesquisar)

  let divBotaoResponsivo = document.createElement('div')
  divBotaoResponsivo['className'] = "botao-responsivo-filtrar-genero" 
  divBotaoResponsivo.onclick = toggleGenero
  divBotaoPesquisar.appendChild(divBotaoResponsivo)

  let botaoDescer = document.createElement('img')
  botaoDescer.src = "assets/images/flecha-baixo.png"
  botaoDescer['className'] = "seta-descer-responsivo"
  botaoDescer['id'] = "seta-baixo"
  divBotaoResponsivo.appendChild(botaoDescer)

  for (let el = 0; el < todosGeneros.length; el++) {
    let divButtonFiltragem = document.createElement('div')
    divButtonFiltragem['className'] = "container-botao-filtrar"
    divBotaoResponsivo.appendChild(divButtonFiltragem)

    let buttonFiltragem = document.createElement('button')
    buttonFiltragem['className'] = "botao-filtrar-genero"   
    buttonFiltragem.onclick = mostraCategoria
    buttonFiltragem.textContent = `${todosGeneros[el]}`
    divButtonFiltragem.appendChild(buttonFiltragem) 
  }

  if (document.getElementById("seta-cima")) {
    toggleGenero()
  }

  if (dados.length > 0) {
    for (produto of dados) {
      if (contador % 5 == 0) {
        var row = document.createElement('div')
        row['className'] = `container-produtos-pesquisados`
        containerProdutos.appendChild(row);
      }
      let novaDiv = document.createElement('div')
      novaDiv['className'] = "produto-container"
      novaDiv['id'] = produto.id
      novaDiv.onclick = mostrarJogoIndividual
      row.appendChild(novaDiv);

      let divImg = document.createElement('div')
      divImg['className'] = "imagem-container"
      novaDiv.appendChild(divImg);

      let img = document.createElement('img')
      img['src'] = produto.img
      img['className'] = "imagem-produto"
      img['alt'] = `Imagem do jogo ${produto.titulo}`
      divImg.appendChild(img)

      let tipo = document.createElement('p')
      tipo['className'] = "tipo-produto"
      tipo.textContent = produto.tipo
      novaDiv.appendChild(tipo)

      let nH1 = document.createElement('h1');
      nH1['className'] = "titulo-produto"
      nH1.textContent = produto.titulo
      novaDiv.appendChild(nH1)

      let pPreco = document.createElement('p')
      pPreco['className'] = "preco-produto"
      if (produto.valor != 'Gratuito') pPreco.textContent = `R$ ${produto.valor}`
      else pPreco.textContent = 'Gratuito'
      novaDiv.appendChild(pPreco)
      contador++
    }
  } else {
    let divSemProdutos = document.createElement('div')
    divSemProdutos['className'] = "container-sem-produtos"
    containerProdutos.appendChild(divSemProdutos)
    
    let nH1 = document.createElement('h1');
    nH1['className'] = "produto-nao-encontrado"
    nH1.textContent = "Nenhum resultado encontrado"
    divSemProdutos.appendChild(nH1)

    let pSemProduto = document.createElement('p')
    pSemProduto['className'] = "sem-produtos-texto"
    pSemProduto.textContent = "Infelizmente não achamos nenhum resultado para a sua busca."
    divSemProdutos.appendChild(pSemProduto)
  }
}


// Formata o texto
function formatarTexto(texto) {
  return texto.toLowerCase().split("").filter(a => a != ":").reduce((a, b) => a + b)

}


// Pesquisa o nome do jogo
function pesquisar() {
  let jogosMostrados = document.querySelectorAll(".produto-container")
  let arrayJogos = []
  let jogosSelecionado = []
  for (jogo of dadosProdutos.produtos) {
    for (div of jogosMostrados) {
      if (jogo.id == div.id) {
      jogosSelecionado.push(jogo)
      }
    }
  }
  if (document.querySelector(".pesquisar-input").value != '') {
    let input = formatarTexto(document.querySelector(".pesquisar-input").value).split(" ")
    if (input.length == 1) {
      for (jogo of jogosSelecionado) {
        let jogoTitulo = formatarTexto(jogo.titulo)
        if (jogoTitulo.includes(input)) {
          arrayJogos.push(jogo)
        }
      }
    }
    if (input.length > 1) {
      input = input.reduce((a, b) => a + " " + b)
      for (jogo of jogosSelecionado) {
        let jogoTitulo = formatarTexto(jogo.titulo)
        if (jogoTitulo.includes(input)) {
          arrayJogos.push(jogo)
        }
      }
    }
  }
  jogosPesquisados("containerProdutos", arrayJogos)
}


// Filtra os jogos por genero
function filtrarPorGenero(generoJogo) {
  let arrayGenero = []
  for (jogo of dadosProdutos.produtos) {
    if (jogo.genero == generoJogo) {
      arrayGenero.push(jogo)
    }
  }
  jogosPesquisados("containerProdutos", arrayGenero)
}


// Parametro para filtrar por genero
function mostraCategoria() {
  if (this.textContent != "Todos" && this.textContent != "Sugeridos") {
    filtrarPorGenero(this.textContent)  
  } else {
    if (this.textContent == "Todos") {
      jogosPesquisados("containerProdutos", dadosProdutos.produtos)
    } else {
      filtrarPorGenero(dadosUsuario.usuario.categoriasPref)  
    }
  }
}


// Move o carrossel para direira
function irParaDireitaSecaoDeJogos() {
  let containerGenero = document.querySelector(`#${this.id}.carrossel-container`);
  containerGenero.style.transform = `translateX(-${1 * 50}%)`;
}


// Move o carrossel para esquerda
function irParaEsquerdaSecaoDeJogos() {
  let containerGenero = document.querySelector(`#${this.id}.carrossel-container`);
  containerGenero.style.transform = `translateX(0%)`;
}


// Mostra o botao do filtro genero
function toggleGenero() {
  for (botao of document.querySelectorAll(".container-botao-filtrar")) {
    botao.classList.toggle("toggle-botao")
  }
  let seta = document.querySelector(".seta-descer-responsivo")
  if (seta.id == "seta-baixo") {
    seta.id = "seta-cima"
    seta.style.transform = 'rotate(180deg)'
  } else {
    seta.id = "seta-baixo"
    seta.style.transform = 'none'
  }
}

// Faz o login do usuario
function logar() {
  let userSenha = document.querySelectorAll(".input-login")
  for (input of userSenha) {
    let valorInput = input.value
    if (input.type == "password") {
      dadosUsuario.usuario.senha = valorInput
    } else {
      dadosUsuario.usuario.nome = valorInput
    }
  }
  let preferencia = document.querySelector(".seletor").value
  dadosUsuario.usuario.categoriasPref = preferencia
  if (dadosUsuario.usuario.nome != "" && dadosUsuario.usuario.senha != "" && dadosUsuario.usuario.categoriasPref != "") {
    localStorage.setItem("Nome Usuario", dadosUsuario.usuario.nome)
    localStorage.setItem("Senha Usuario", dadosUsuario.usuario.senha)
    localStorage.setItem("Preferencia Usuario", dadosUsuario.usuario.categoriasPref)
    localStorage.setItem("Jogos Comprados", null)
    localStorage.setItem("Login", 'true')
    window.location.href = "https://26851ccc-b356-4d36-8620-31408a9c4434-00-1ng2uub4loml3.janeway.replit.dev/"
  }  
}


function login() {
  if (localStorage.getItem("Login") == 'true') {
    let containerLogin = document.querySelector(".container-login")
      
    let divLogin = document.createElement('div')
    divLogin['className'] = "info-login"
    containerLogin.appendChild(divLogin)
  }
}

  
function deslogar() {
  localStorage.removeItem("Nome Usuario")
  localStorage.removeItem("Senha Usuario")
  localStorage.removeItem("Preferencia Usuario")
  localStorage.removeItem("Jogos Comprados")
  localStorage.removeItem("Login")
  window.location.href = "https://26851ccc-b356-4d36-8620-31408a9c4434-00-1ng2uub4loml3.janeway.replit.dev/"
}

function verificacaoLogin() {
  if (localStorage.getItem("Login") == 'true') {
    let containerLogin = document.querySelector(".info-login")
    containerLogin.innerHTML = ""

    let pBemVindo = document.createElement('p')
    pBemVindo['className'] = "titulo-login"
    pBemVindo.textContent = `Bem-Vindo`
    containerLogin.appendChild(pBemVindo)

    let buttonDeslogar = document.createElement('button')
    buttonDeslogar.className = "button-login"
    buttonDeslogar.textContent = "Deslogar"
    buttonDeslogar.onclick = deslogar
    containerLogin.appendChild(buttonDeslogar)
  }
}