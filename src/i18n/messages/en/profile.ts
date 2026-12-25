import type { Translation } from "../../message.ts";
import type { profile as source } from "../pl/profile.ts";

export const profile = {
  "profile.corner": "Profile",
  "profile.add": "Add profile",
  "profile.none": "No profile",
  "profile.edit": "Edit",
  "profile.editName": "Edit {name}",
  "profile.delete": "Delete",
  "profile.deleteName": "Delete {name}",
  "profile.deleteQuestion": "Delete {name}’s profile?",
  "profile.cancel": "Cancel",
  "profile.create": "Create",
  "profile.nameTitle": "Name",
  "profile.nameLabel": "Name:",
  "profile.nameEmpty": "Enter a name",
  "profile.nameTooLong": "A name can have up to 40 characters",
  "profile.nameDuplicate": "That name is already taken",
  "profile.favoriteTitle": "Favourite character",
  "profile.favoriteLabel": "Favourite character:",

  "summary.intro":
    "The settings of each card are remembered automatically; the favourite character changes only when you choose it.",
  "summary.usedList": "Cards with this profile’s settings",
  "summary.defaultsList": "Cards with default settings",
  "summary.defaultsCount": "Default ({count})",
  "summary.default": "default",
  "summary.colors": "colours",
  "summary.noLines": "no lines",
  "summary.digits": "numbers",
  "summary.shapes": "shapes",
  "summary.numberedBadge": "level {level}",

  "ownImage.change": "Change",
  "ownImage.tooLarge": "The file is larger than 8 MB.",
  "ownImage.wrongType": "Choose a JPEG, PNG or WebP file.",
  "ownImage.unreadable": "This file cannot be opened.",
  "ownImage.notKept": "Could not keep the picture.",
} satisfies Translation<typeof source>;
