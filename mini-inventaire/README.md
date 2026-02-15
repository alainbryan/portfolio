# Mini Inventaire Accessible.

Application web interactive développée en JavaScript (vanilla) permettant de gérer un mini inventaire ou une checklist de matériel.

Ce projet met l’accent sur :
- la manipulation du DOM
- la gestion d’événements
- une logique métier simple
- l’accessibilité (ARIA, navigation clavier, focus visible)
- l’expérience utilisateur

---

## Objectifs du projet.

Montrer la capacité à :

- Créer une application interactive côté navigateur
- Gérer un état (liste d’objets)
- Implémenter des filtres dynamiques
- Mettre en place une recherche en temps réel
- Sauvegarder des données avec `localStorage`
- Concevoir une interface accessible

---

## Fonctionnalités

- Ajouter un élément avec catégorie (PC, Écran, Câble, Consommable)
- Marquer un élément comme fait
- Supprimer un élément
- Supprimer tous les éléments “fait”
- Recherche dynamique (filtrer en tapant)
- Filtres : Tout, À faire, Fait
- Compteur dynamique : Fait, Total
- Sauvegarde automatique via localStorage

---

## Accessibilité

- Navigation complète au clavier
- Focus visible (`:focus-visible`)
- Annonces dynamiques via `aria-live`
- Labels associés aux champs
- Structure sémantique claire

L’application reste utilisable avec un lecteur d’écran.

---

## Logique technique

Les éléments sont stockés sous forme d’objets :

```js
{
  id: string,
  name: string,
  category: string,
  done: boolean,
  createdAt: number
}
