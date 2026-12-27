import type { Translation } from "../../message.ts";
import type { profile as source } from "../pl/profile.ts";

export const profile = {
  "profile.corner": "Perfil",
  "profile.add": "Añadir perfil",
  "profile.none": "Sin perfil",
  "profile.edit": "Editar",
  "profile.editName": "Editar el perfil de {name}",
  "profile.delete": "Eliminar",
  "profile.deleteName": "Eliminar el perfil de {name}",
  "profile.deleteQuestion": "¿Eliminar el perfil de {name}?",
  "profile.cancel": "Cancelar",
  "profile.create": "Crear",
  "profile.nameTitle": "Nombre",
  "profile.nameLabel": "Nombre:",
  "profile.nameEmpty": "Escribe un nombre",
  "profile.nameTooLong": "El nombre puede tener 40 caracteres como máximo",
  "profile.nameDuplicate": "Ese nombre ya existe",
  "profile.favoriteTitle": "Personaje favorito",
  "profile.favoriteLabel": "Personaje favorito:",

  "summary.intro":
    "Los ajustes de cada ficha se guardan automáticamente. El personaje favorito solo cambia si lo cambias tú.",
  "summary.usedList": "Fichas con ajustes del perfil",
  "summary.defaultsList": "Fichas con ajustes predeterminados",
  "summary.defaultsCount": "Predeterminados ({count})",
  "summary.default": "predeterminado",
  "summary.colors": "colores",
  "summary.noLines": "sin líneas",
  "summary.digits": "números",
  "summary.shapes": "formas",
  "summary.numberedBadge": "nivel {level}",

  "ownImage.change": "Cambiar",
  "ownImage.tooLarge": "El archivo ocupa más de 8 MB.",
  "ownImage.wrongType": "Elige un archivo JPEG, PNG o WebP.",
  "ownImage.unreadable": "No se puede abrir este archivo.",
  "ownImage.notKept": "No se ha podido guardar la imagen.",
} satisfies Translation<typeof source>;
