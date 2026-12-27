import type { Translation } from "../../message.ts";
import type { profile as source } from "../pl/profile.ts";

export const profile = {
  "profile.corner": "Perfil",
  "profile.add": "Adicionar perfil",
  "profile.none": "Sem perfil",
  "profile.edit": "Editar",
  "profile.editName": "Editar o perfil de {name}",
  "profile.delete": "Eliminar",
  "profile.deleteName": "Eliminar o perfil de {name}",
  "profile.deleteQuestion": "Eliminar o perfil de {name}?",
  "profile.cancel": "Cancelar",
  "profile.create": "Criar",
  "profile.nameTitle": "Nome",
  "profile.nameLabel": "Nome:",
  "profile.nameEmpty": "Escreva um nome",
  "profile.nameTooLong": "O nome pode ter, no máximo, 40 caracteres",
  "profile.nameDuplicate": "Esse nome já existe",
  "profile.favoriteTitle": "Personagem favorita",
  "profile.favoriteLabel": "Personagem favorita:",

  "summary.intro":
    "As definições de cada ficha são guardadas automaticamente. A personagem favorita só muda se a alterar.",
  "summary.usedList": "Fichas com definições do perfil",
  "summary.defaultsList": "Fichas com predefinições",
  "summary.defaultsCount": "Com predefinições ({count})",
  "summary.default": "predefinições",
  "summary.colors": "cores",
  "summary.noLines": "sem linhas",
  "summary.digits": "números",
  "summary.shapes": "formas",
  "summary.numberedBadge": "nível {level}",

  "ownImage.change": "Alterar",
  "ownImage.tooLarge": "O ficheiro tem mais de 8 MB.",
  "ownImage.wrongType": "Escolha um ficheiro JPEG, PNG ou WebP.",
  "ownImage.unreadable": "Não é possível abrir este ficheiro.",
  "ownImage.notKept": "Não foi possível guardar a imagem.",
} satisfies Translation<typeof source>;
