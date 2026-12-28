import type { Translation } from "../../message.ts";
import type { howItWorks as source } from "../pl/how-it-works.ts";

export const howItWorks = {
  "howItWorks.pageTitle": "PrintoKids - Comment ça marche",
  "howItWorks.heading": "Comment ça marche",
  "howItWorks.group.settings": "Réglages et règles",
  "howItWorks.group.cards": "Fiches",
  "howItWorks.group.goodToKnow": "Bon à savoir",
  "howItWorks.openCard": "Ouvrir {title}",

  "howItWorks.onScreen.title": "Fiches à l’écran",
  "howItWorks.onScreen.intro":
    "L’enfant peut résoudre certaines fiches sur l’écran d’un téléphone, d’une tablette ou d’un ordinateur, sans les imprimer. Vous choisissez la fiche, le niveau et les réglages, vous générez la fiche, vous touchez «\u00a0Résoudre à l’écran\u00a0», puis vous donnez l’appareil à l’enfant. Le jeu occupe tout l’écran et ne contient pas de texte à lire. Pour en sortir, utilisez la flèche en haut à gauche ou le bouton Retour\u00a0; si une partie est en cours, le jeu demande d’abord une confirmation.",
  "howItWorks.onScreen.play":
    "L’enfant touche les réponses et vérifie la fiche avec le bouton ✓, et le personnage choisi félicite l’enfant pour une bonne réponse. Le jeu n’enregistre rien, ni dans le profil ni sur l’appareil, et l’impression de la fiche fonctionne comme toujours.",
  "howItWorks.onScreen.speaker":
    "Si le navigateur a une voix française, un bouton avec un haut-parleur se trouve à côté de la flèche de sortie\u00a0: toucher le bouton lit la consigne à voix haute, le toucher de nouveau arrête la lecture. Sur la fiche «\u00a0Lire l’heure\u00a0» avec «\u00a024 h\u00a0», un petit haut-parleur lit aussi le moment de la journée, par exemple «\u00a0le matin\u00a0». Sans voix française, il n’y a pas de haut-parleur.",
  "howItWorks.onScreen.cards":
    "Ces fiches portent la mention «\u00a0{tag}\u00a0» sur leur vignette dans le catalogue, et l’option «\u00a0{switch}\u00a0» sous les filtres au-dessus du catalogue n’affiche qu’elles\u00a0; elle se combine avec la compétence choisie. Aujourd’hui, ce sont\u00a0: {titles}.",

  "howItWorks.character.title": "Personnage et votre image",
  "howItWorks.character.onCards":
    "Dans le labyrinthe, le personnage se tient au départ. Sur les autres fiches, il se tient à côté de la consigne et la «\u00a0dit\u00a0» dans une bulle. Le personnage est une décoration\u00a0: il ne change ni l’exercice, ni la réponse, ni la difficulté, et il s’imprime en couleurs.",
  "howItWorks.character.ownImage":
    "Au lieu d’un personnage du catalogue, vous pouvez choisir «\u00a0Votre image\u00a0» dans la liste des personnages\u00a0: dans le choix «\u00a0Personnage\u00a0» de la barre d’une fiche, lors de la création d’un profil et pour le personnage favori. Choisissez un fichier sur votre appareil, par exemple une photo de l’enfant ou un de ses dessins (JPEG, PNG, WebP ou HEIC, jusqu’à 8 Mo). L’image reste dans le navigateur et n’est pas envoyée à un serveur. Elle peut aussi être le personnage favori du profil.",

  "howItWorks.levels.title": "Niveaux",
  "howItWorks.levels.rules":
    "Vous choisissez le niveau dans la barre de chaque fiche. Une fiche a soit les niveaux facile, moyen et difficile, soit des numéros (Niveau 1, 2, 3…). Chaque niveau a une courte description de ce qui change. Les niveaux n’évaluent pas l’enfant, et les numéros et les noms ne se comparent pas d’une fiche à l’autre. Seules les fiches «\u00a0Labyrinthe\u00a0», «\u00a0Symétrie\u00a0», «\u00a0Suites logiques\u00a0» et «\u00a0Dessin fléché\u00a0» indiquent un âge habituel, pour vous aider à faire un premier choix. Les niveaux de chaque fiche se trouvent dans sa ligne ci-dessous, dans le groupe «\u00a0Fiches\u00a0».",

  "howItWorks.profile.title": "Profil de l’enfant et personnage favori",
  "howItWorks.profile.remembers":
    "Un profil, c’est un prénom et un personnage favori. Le profil enregistre tout seul les réglages de chaque fiche (niveau, couleurs, catégorie et autres)\u00a0: à la visite suivante, la barre est comme l’enfant l’a laissée. Chaque changement est enregistré aussitôt, sans bouton «\u00a0Enregistrer\u00a0». Sans profil, l’appareil garde les derniers réglages séparément pour chaque fiche. Il n’est pas nécessaire d’avoir un profil pour imprimer.",
  "howItWorks.profile.favorite":
    "Le personnage favori ne change que si vous le décidez\u00a0: dans la fenêtre du profil ou avec «\u00a0Définir comme favori\u00a0» sous la liste des personnages dans la barre. Un autre personnage choisi dans la barre ne reste que jusqu’à la fin de votre visite sur cette page, et le favori revient la fois suivante.",

  "howItWorks.seasons.title": "Saisons et occasions spéciales",
  "howItWorks.seasons.windows":
    "Certains personnages et certaines catégories d’objets n’apparaissent dans les listes qu’à leurs dates, selon la date de l’appareil. Au printemps (du 1er mars au 31 mai), la liste des personnages contient la Cigogne, le Papillon et l’Abeille, en été (du 1er juin au 31 août) la Coccinelle et le Crabe, et en automne (du 1er septembre au 30 novembre) le Hérisson, le Renard et l’Écureuil. Du 1er décembre au 6 janvier s’ajoutent le Père Noël et le Renne, et la barre des fiches «\u00a0Symétrie\u00a0», «\u00a0Nonogramme\u00a0», «\u00a0Dessin fléché\u00a0» et «\u00a0Dessin sur quadrillage\u00a0» propose la catégorie «\u00a0Noël\u00a0». Du 1er décembre à la fin de février, la liste contient aussi le Bonhomme de neige, le Pingouin et l’Ours polaire, et la barre la catégorie «\u00a0Hiver\u00a0». Du 1er mars au 31 mai, la barre propose aussi la catégorie «\u00a0Printemps\u00a0» (œuf de Pâques, crocus, pâquerette, ruche, tulipe, coccinelle, cigogne, arrosoir), et du 1er juin au 31 août la catégorie «\u00a0Été\u00a0» (soleil, pastèque, parasol, étoile de mer, tente, crabe, voilier, seau et pelle, flamant rose, ainsi que fraise, ananas, phare et cornet de glace).",
  // The dates are the same in every language. Days that France keeps on other dates (mothers,
  // grandparents, children) are not named here, only their characters and dates (S-76, question 10 of the plan).
  "howItWorks.seasons.events":
    "Autour de certaines occasions spéciales, la liste contient d’autres personnages, de deux semaines avant le jour jusqu’au lendemain\u00a0: Mamie et Papi (du 7 au 23 janvier), l’Ours en peluche et Cupidon (Saint-Valentin, du 31 janvier au 15 février), le Petit lapin et le Poussin (Pâques, du 8 mars au 30 avril), Maman (du 12 au 27 mai), l’Ours en peluche avec un ballon (du 18 mai au 2 juin), Papa (du 9 au 24 juin), la Chouette ainsi que le Garçon et la Fille avec un cartable (rentrée des classes, du 15 août au 7 septembre), et le Fantôme, la Chauve-souris et l’Araignée au bout d’un fil (Halloween, du 17 octobre au 1er novembre). L’Ours en peluche est aussi dans la liste du 11 au 26 novembre.",
  "howItWorks.seasons.outside":
    "En dehors de ses dates, un personnage n’est pas dans la liste, mais un favori enregistré ou le dernier utilisé reste, et «\u00a0Toutes\u00a0» choisit toute l’année parmi tous les objets du catalogue.",

  "howItWorks.data.title": "Vos données",
  "howItWorks.data.onDevice":
    "Les profils, les réglages des fiches et votre image restent dans le navigateur de cet appareil. L’application n’a pas de comptes et ne les envoie pas à un serveur.",
  "howItWorks.data.speaker":
    "Le haut-parleur lit la phrase fixe de la consigne avec la voix du navigateur. Si l’appareil n’a pas de voix française locale, le navigateur peut envoyer cette phrase à son service vocal, et la phrase peut révéler le niveau et le mode de la fiche. Il en va de même pour le moment de la journée sur la fiche «\u00a0Lire l’heure\u00a0». L’application ne transmet ni le profil, ni le prénom, ni aucun autre réglage.",
} satisfies Translation<typeof source>;
