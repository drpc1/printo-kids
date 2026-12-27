import type { Translation } from "../../message.ts";
import type { howItWorks as source } from "../pl/how-it-works.ts";

export const howItWorks = {
  "howItWorks.pageTitle": "PrintoKids - Como funciona",
  "howItWorks.heading": "Como funciona",
  "howItWorks.group.settings": "Definições e regras",
  "howItWorks.group.cards": "Fichas",
  "howItWorks.group.goodToKnow": "Bom saber",
  "howItWorks.openCard": "Abrir: {title}",

  "howItWorks.onScreen.title": "Fichas no ecrã",
  "howItWorks.onScreen.intro":
    "Algumas fichas podem ser resolvidas no ecrã do telemóvel, do tablet ou do computador, sem imprimir. Escolha a ficha, o nível e as definições, gere a ficha, toque em «Resolver no ecrã» e dê o dispositivo à criança. O jogo ocupa o ecrã inteiro e não tem textos para ler. Para sair, use a seta no canto superior esquerdo ou o botão Voltar; se o jogo ainda não terminou, primeiro é pedida uma confirmação.",
  "howItWorks.onScreen.play":
    "A criança toca nas respostas e verifica a ficha com o botão ✓; se estiver tudo certo, a personagem escolhida dá-lhe os parabéns. O jogo não guarda nada, nem no perfil nem no dispositivo, e a ficha pode ser impressa como sempre.",
  "howItWorks.onScreen.speaker":
    "Se o navegador tiver uma voz em português, ao lado da seta de saída há um botão com um altifalante: um toque lê em voz alta a instrução da ficha e outro toque interrompe a leitura. Na ficha «Relógio» com horas de 24 h, um altifalante pequeno lê também a parte do dia, por exemplo «da manhã». Sem uma voz em português não há altifalantes.",
  "howItWorks.onScreen.cards":
    "No catálogo, estas fichas têm a etiqueta «{tag}» na miniatura, e o interruptor «{switch}», por cima do catálogo, mostra só essas fichas; pode ser combinado com a competência escolhida. Neste momento são: {titles}.",

  "howItWorks.character.title": "Personagem e imagem própria",
  "howItWorks.character.onCards":
    "No labirinto, a personagem está junto ao início. Nas outras fichas está junto à instrução e «diz» a instrução num balão. A personagem é um enfeite: não altera o exercício, a resposta nem a dificuldade, e é impressa a cores.",
  "howItWorks.character.ownImage":
    "Em vez de uma personagem do catálogo, pode escolher «Imagem própria» na lista de personagens: em «Personagem», na barra da ficha, ao criar um perfil e ao escolher a personagem favorita. Escolha um ficheiro do seu dispositivo, por exemplo uma fotografia da criança ou um desenho feito por ela (JPEG, PNG, WebP ou HEIC, até 8 MB). A imagem fica no navegador e não é enviada para nenhum servidor. Também pode ser a personagem favorita do perfil.",

  "howItWorks.levels.title": "Níveis",
  "howItWorks.levels.rules":
    "O nível escolhe-se na barra de cada ficha. Uma ficha tem os níveis fácil, médio e difícil, ou então números (Nível 1, 2, 3…). Cada nível tem uma breve descrição do que muda. Os níveis não avaliam a criança, e os números e os nomes não se podem comparar entre fichas. Só nas fichas «Labirinto», «Simetria», «Sequências» e «Ditado gráfico» é indicada uma idade habitual, como orientação para a primeira escolha. Os níveis de cada ficha estão mais abaixo, no grupo «Fichas».",

  "howItWorks.profile.title": "Perfil da criança e personagem favorita",
  "howItWorks.profile.remembers":
    "Um perfil é um nome e uma personagem favorita. O perfil guarda automaticamente as definições da barra de cada ficha (nível, cores, categoria e outras), por isso, na próxima visita, a barra estará como ficou da última vez. Cada alteração é guardada de imediato, sem nenhum botão «Guardar». Sem perfil, o dispositivo recorda as últimas definições de cada ficha em separado. Para imprimir não é preciso um perfil.",
  "howItWorks.profile.favorite":
    "A personagem favorita só muda se a alterar: na janela do perfil ou com «Definir como favorita», por baixo da lista de personagens da barra. Outra personagem escolhida na barra só é usada até ao fim da visita a essa página; na próxima vez volta a favorita.",

  "howItWorks.seasons.title": "Estações do ano e ocasiões especiais",
  "howItWorks.seasons.windows":
    "Algumas personagens e categorias de objetos só aparecem nas listas nas suas datas, segundo o dia indicado pelo dispositivo. Na primavera (de 1 de março a 31 de maio) há a cegonha, a borboleta e a abelha; no verão (de 1 de junho a 31 de agosto), a joaninha e o caranguejo; no outono (de 1 de setembro a 30 de novembro), o ouriço, a raposa e o esquilo. De 1 de dezembro a 6 de janeiro juntam-se o Pai Natal e a rena, e nas fichas «Simetria», «Nonograma», «Ditado gráfico» e «Copia o desenho» aparece a categoria «Natal». De 1 de dezembro ao fim de fevereiro há também o boneco de neve, o pinguim e o urso polar, além da categoria «Inverno». De 1 de março a 31 de maio aparece também a categoria «Primavera» (ovo da Páscoa, croco, margarida, colmeia, tulipa, joaninha, cegonha e regador) e, de 1 de junho a 31 de agosto, a categoria «Verão» (sol, melancia, guarda-sol, estrela-do-mar, tenda, caranguejo, veleiro, balde com pá e flamingo, e também morango, ananás, farol e cone de gelado).",
  // The dates are the same in every language. Days that Portugal keeps on other dates (mothers, fathers, grandparents)
  // are not named here, only their characters and dates (S-75, question 10 of the plan). Children's Day is 1 June there.
  "howItWorks.seasons.events":
    "Por altura de algumas ocasiões especiais, a lista tem mais personagens, desde duas semanas antes até ao dia seguinte: a avó e o avô (de 7 a 23 de janeiro), o ursinho e o Cupido (Dia dos Namorados, de 31 de janeiro a 15 de fevereiro), o coelhinho e o pintainho (Páscoa, de 8 de março a 30 de abril), a mamã (de 12 a 27 de maio), o ursinho com balão (Dia da Criança, de 18 de maio a 2 de junho), o papá (de 9 a 24 de junho), o mocho e o menino e a menina com mochila (regresso às aulas, de 15 de agosto a 7 de setembro), e o fantasma, o morcego e a aranha no seu fio (Halloween, de 17 de outubro a 1 de novembro). O ursinho está na lista também de 11 a 26 de novembro.",
  "howItWorks.seasons.outside":
    "Fora das suas datas, uma personagem não está na lista, mas mantém-se se for a favorita guardada ou a última usada. A opção «Todas» escolhe durante todo o ano entre todos os objetos do catálogo.",

  "howItWorks.data.title": "Os seus dados",
  "howItWorks.data.onDevice":
    "Os perfis, as definições das fichas e a imagem própria ficam no navegador deste dispositivo. A aplicação não tem contas e não os envia para nenhum servidor.",
  "howItWorks.data.speaker":
    "O altifalante lê a frase fixa da instrução com a voz do navegador. Se o dispositivo não tiver uma voz local em português, o navegador pode enviar essa frase para o seu serviço de voz, e a frase pode revelar o nível e o modo da ficha. O mesmo acontece com a parte do dia na ficha «Relógio». A aplicação não lhe transmite o perfil, o nome nem outras definições.",
} satisfies Translation<typeof source>;
