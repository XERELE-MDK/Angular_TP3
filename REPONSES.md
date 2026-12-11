# TP 03 — Réponses : le calculateur d'investissement

Les erreurs relevées ci-dessous ont toutes été provoquées réellement avec `ng build`
(Angular CLI 22.3), puis annulées. Les résultats d'affichage ont été vérifiés dans le navigateur.

## 4.3 — Analyse de la maquette

- **Les valeurs saisies** appartiennent à `UserInput` : c'est lui qui contient le formulaire et les
  4 signals liés aux champs.
- **Les résultats** sont nécessaires à `InvestmentResults`, qui affiche le tableau.
- **Pourquoi ne pas tout écrire dans `App` ?** Chaque composant a une seule responsabilité (saisir,
  afficher), ce qui rend le code plus court, plus lisible et réutilisable. On peut modifier le
  tableau sans toucher au formulaire, tester chaque partie séparément et réutiliser un composant
  ailleurs. Un `App` qui ferait tout deviendrait vite un gros fichier difficile à maintenir.

## Questions rapides et expériences

### 5.2 — Expérience `typeof this.duration()`

- `typeof this.duration()` donne **`number`** : avec `type="number"`, `ngModel` convertit la saisie
  en nombre (la console affiche `100000 12000 5 10`, sans guillemets).
- Après avoir vidé le champ « Durée », `this.duration()` vaut **`null`** (console :
  `100000 12000 5 null`). Le type TypeScript dit `number`, mais à l'exécution la valeur peut être
  `null` : c'est pour cela que la validation de l'exercice 5.8 doit le prendre en compte.

### 5.2 — Pourquoi `[(ngModel)]="duration"` sans parenthèses ?

La liaison bidirectionnelle doit pouvoir **lire et écrire** la valeur. En écrivant `duration`, on
passe à `ngModel` le signal lui-même (un `WritableSignal`) : Angular lit sa valeur pour remplir le
champ et appelle `duration.set(...)` à chaque saisie. Avec `duration()`, on ne passerait qu'un
nombre, une simple copie de la valeur, impossible à mettre à jour. Dans le code TypeScript, on
écrit `duration()` parce qu'on veut **lire** la valeur courante.

### 5.3 — Expérience : propriété `duration` oubliée dans l'objet émis

```
✘ [ERROR] TS2345: Argument of type '{ initialInvestment: number; annualInvestment: number; expectedReturn: number; }' is not assignable to parameter of type 'InvestmentInputData'.
  Property 'duration' is missing in type '{ initialInvestment: number; annualInvestment: number; expectedReturn: number; }' but required in type 'InvestmentInputData'.
```

Le typage de l'`output` est un **contrat** entre l'enfant et le parent : un objet incomplet ou mal
formé est refusé **à la compilation**, au lieu de provoquer un calcul faux à l'exécution (ici, une
boucle `for` avec `duration` à `undefined` ne s'exécuterait jamais). Côté parent, `$event` est typé
`InvestmentInputData`, ce qui donne aussi l'autocomplétion.

### 5.3 — `type` ou `interface` ?

Pour décrire la forme d'un objet, les deux sont presque équivalents. Différences :

- une `interface` peut être **étendue** (`extends`) et **complétée** par une seconde déclaration
  du même nom (fusion de déclarations) ;
- un `type` est un **alias** qui peut décrire autre chose qu'un objet : unions
  (`'MRU' | 'EUR'`), intersections, tuples, types calculés.

Pour des données (objets échangés entre composants), on privilégie l'**`interface`** : c'est la
convention du projet (`UserData`, `TaskData`…), elle est extensible et donne des messages d'erreur
qui citent son nom. On garde `type` pour les unions et les types composés.

### 5.4 — Pourquoi `undefined` au départ plutôt que `[]` ?

`undefined` signifie « **aucun calcul n'a encore été fait** ». Dans `InvestmentResults`,
`@if (results(); as rows)` est faux pour `undefined`, ce qui affiche le message « Saisissez vos
paramètres puis cliquez sur « Calculer ». ». Un tableau vide `[]` est **vrai** dans un `@if` : on
afficherait un tableau sans lignes, avec seulement les en-têtes, et jamais le message. `undefined`
permet donc de distinguer « pas encore calculé » de « calculé, mais sans résultat ».

Vérifié : avec 100 000 / 12 000 / 5 / 10, la première ligne vaut `valueEndOfYear: 117000`.

### 5.5 — Expérience : `[results]="resultsData"` sans parenthèses

```
✘ [ERROR] TS2740: Type 'WritableSignal<InvestmentResultData[] | undefined>' is missing the following properties from type 'InvestmentResultData[]': pop, push, concat, join, and 28 more.
```

Sans parenthèses, on transmet **le signal lui-même** et non sa valeur : un `WritableSignal` n'est
pas un tableau, il lui manque toutes les méthodes d'un tableau (`pop`, `push`…).

### 5.6 — Expérience : `CurrencyPipe` retiré des imports

```
✘ [ERROR] NG8004: No pipe found with name 'currency'.
To fix this, import the "CurrencyPipe" class from "@angular/common" and add it to the "imports" array of the component.
```

Le compilateur suggère d'importer `CurrencyPipe` depuis `@angular/common` et de l'ajouter au
tableau `imports` du composant. L'erreur apparaît 4 fois, une par cellule qui utilise le pipe.

### 5.6 — Devise par défaut et séparateur

Avec `{{ row.valueEndOfYear | currency }}`, la ligne 1 affiche **`$117,000.00`** : la devise par
défaut est le **dollar américain (USD)**, avec 2 décimales. La devise par défaut vient du jeton
`DEFAULT_CURRENCY_CODE`, qui vaut `'USD'` si on ne le fournit pas. La **virgule** comme séparateur
de milliers (et le point pour les décimales) vient de la **locale par défaut `en-US`** (jeton
`LOCALE_ID`) : le pipe applique les conventions de format de cette locale.

Résultat final, ligne 1 : `MRU117,000 | MRU5,000 | MRU5,000 | MRU112,000`.

### 5.7 — Pourquoi le template de `InvestmentResults` ne change pas ?

Le template lit `results()`. Avant, `results` était un `input()`, donc un signal en lecture seule ;
maintenant, c'est la vue `asReadonly()` du service, elle aussi un signal en lecture seule, avec le
**même nom** et le **même type de valeur** (`InvestmentResultData[] | undefined`). Le template ne
sait pas d'où vient le signal : il appelle `results()` de la même façon.

### 5.7 — Expérience : `this.results.set(undefined)`

```
✘ [ERROR] TS2339: Property 'set' does not exist on type 'Signal<InvestmentResultData[] | undefined>'.
```

`asReadonly()` renvoie un `Signal`, sans `set()` ni `update()`. Seul le service, qui garde le
`WritableSignal` privé, peut modifier les résultats : aucun composant ne peut corrompre l'état par
erreur, et cette garantie est vérifiée à la compilation.

### 5.7 — Comparaison des deux architectures

| | Version 5.6 (input / output) | Version 5.7 (service) |
|---|---|---|
| Bindings dans `app.html` | 2 : `(calculate)` et `[results]` | 0 |
| Rôle de `App` | Intermédiaire : reçoit l'événement, calcule, stocke et retransmet | Simple mise en page |
| Testabilité | Composants « purs » faciles à tester seuls, mais calcul mêlé au composant `App` | Calcul testable seul dans le service, sans DOM ; composants testés avec un service simulé |

Je garderais la version **input / output** pour des composants de **présentation réutilisables**,
quand la donnée ne concerne qu'un parent et son enfant direct, ou quand il faut **plusieurs
instances indépendantes** (par exemple deux simulateurs côte à côte pour comparer deux placements :
un service racine unique partagerait les mêmes résultats entre les deux).

### 5.8 — Pourquoi `type="button"` sur « Réinitialiser » ?

Dans un `<form>`, un `<button>` sans `type` est un bouton **`submit`** par défaut. Sans l'attribut,
un clic sur « Réinitialiser » exécuterait d'abord `onReset()`, puis soumettrait le formulaire :
`(ngSubmit)` appellerait `onSubmit()` avec les valeurs qu'on vient de remettre (0, 0, 5, 10), et on
verrait apparaître un tableau de 10 lignes à zéro au lieu du message « Saisissez vos paramètres… ».

Vérifié : avec `type="button"`, après « Réinitialiser », les champs valent 0, 0, 5, 10 et le
message réapparaît, sans aucune ligne de tableau.

### Tests de 5.8

| Saisie | Bouton « Calculer » | Message d'erreur |
|---|---|---|
| Durée = 0 | désactivé | affiché |
| Durée vide | désactivé | affiché |
| Durée = 60 | désactivé | affiché |
| Durée = 10 | actif | masqué |
| Capital = -5 | désactivé | affiché |

## Questions de compréhension (section 6)

### 1. Trajet d'une donnée, du champ « Durée » au tableau

**Version 5.6 (input / output) :**

1. La saisie déclenche `ngModel`, qui appelle `duration.set(…)` dans `UserInput`.
2. Au clic sur « Calculer », `(ngSubmit)` appelle `onSubmit()`, qui lit les 4 signals et fait
   `calculate.emit({ … })`.
3. Dans `app.html`, `(calculate)="onCalculateInvestmentResults($event)"` reçoit l'objet ; `App`
   calcule les lignes et fait `resultsData.set(annualData)`.
4. `[results]="resultsData()"` transmet le tableau à l'`input` `results` de `InvestmentResults`.
5. Le template de `InvestmentResults` lit `results()` et réaffiche le tableau avec `@if` / `@for`.

**Version 5.7 (service) :**

1. Même saisie : `duration.set(…)` dans `UserInput`.
2. `onSubmit()` appelle directement `investmentService.calculate({ … })`.
3. Le service calcule et fait `this.resultsData.set(annualData)` sur son signal privé.
4. `InvestmentResults` expose `results`, la vue en lecture seule de ce signal ; son template lit
   `results()`, qui a changé, et le tableau est réaffiché. `App` n'intervient plus.

### 2. Pourquoi un attribut `name` sur les champs `ngModel` d'un `<form>` ?

Dans un `<form>`, la directive `NgForm` crée un groupe de contrôles et y enregistre chaque
`ngModel` **sous la clé donnée par `name`** (pour connaître la valeur et la validité de tout le
formulaire). Sans `name`, Angular ne peut pas enregistrer le champ et lève une erreur à l'exécution
(sauf si le champ est marqué `[ngModelOptions]="{ standalone: true }"`). Deux champs avec le même
`name` partageraient d'ailleurs le même contrôle.

### 3. `(ngSubmit)` par rapport à `(click)` sur le bouton

`(ngSubmit)` est émis par `NgForm` lors de l'événement `submit` du formulaire :

- il **empêche le rechargement de la page** (comportement par défaut d'un `submit` natif) ;
- il se déclenche quel que soit le moyen de soumission : clic sur le bouton `submit`, mais aussi
  **touche Entrée** dans un champ ;
- il marque le formulaire comme soumis (`submitted`).

Un `(click)` ne réagit qu'au clic sur ce bouton précis, pas à la touche Entrée, et dans un `<form>`
le bouton `submit` provoquerait quand même la soumission native.

### 4. Pourquoi `UserInput` ne fait-il pas le calcul ?

Parce que son rôle est seulement de **recueillir la saisie**. Le calcul est de la **logique
métier** : il est placé dans `App` (5.4), puis dans un service (5.7). C'est le principe de
**séparation des responsabilités** (une seule responsabilité par classe) : composants de
présentation d'un côté, logique et état de l'autre. On peut ainsi changer l'algorithme sans toucher
au formulaire, réutiliser le calcul ailleurs et le tester sans interface.

### 5. La syntaxe `@if (results(); as rows)`

L'expression `results()` est évaluée **une seule fois** ; si elle est vraie, sa valeur est rangée
dans la variable locale `rows`, utilisable dans le bloc. Avantages par rapport à
`@if (results())` suivi de `@for (row of results()!; …)` :

- `rows` est **typée** `InvestmentResultData[]` (le `undefined` est exclu par le `@if`), alors que
  `results()!` force le type avec `!` et désactive la vérification de TypeScript ;
- on ne relit pas le signal une seconde fois, et le template est plus lisible.

### 6. Pourquoi `track row.year` ?

`track` doit donner une clé **unique et stable** pour chaque ligne. L'année est unique dans un
tableau de résultats et identifie bien la ligne : lors d'un recalcul, Angular réutilise les lignes
`<tr>` des mêmes années au lieu de tout recréer. Ici, `$index` aurait aussi fonctionné, puisque
`year` vaut toujours `$index + 1` et que les lignes ne sont jamais réordonnées ; mais `row.year`
exprime l'identité de la donnée et resterait correct si on triait ou filtrait le tableau.

### 7. Le format `'1.0-0'`

Le format est `{minIntegerDigits}.{minFractionDigits}-{maxFractionDigits}` :

- `1` : au moins 1 chiffre avant la virgule décimale ;
- `0` : au moins 0 décimale ;
- `0` : au plus 0 décimale, donc le montant est **arrondi à l'unité** (`MRU14,373` pour 14 372,58).

Avec **`'1.2-2'`**, on aurait toujours exactement 2 décimales : `MRU117,000.00`, `MRU6,742.50`,
`MRU14,372.58`.

### 8. Signal privé modifiable et vue publique en lecture seule

- **Un seul écrivain** : seul le service peut changer les résultats, par ses méthodes `calculate()`
  et `reset()`. Les composants ne peuvent que lire (vérifié à la compilation, cf. TS2339).
- L'état reste **cohérent** : impossible de mettre des résultats faux ou incomplets depuis un
  composant.
- **Débogage plus simple** : si les résultats sont faux, on sait qu'il faut regarder le service.
- L'**API du service** est explicite : on voit dans une seule classe comment l'état peut évoluer.

### 9. Pourquoi `isValid` se recalcule tout seul ?

Un `computed` enregistre automatiquement les signals qu'il **lit** pendant son calcul (`duration`,
`initialInvestment`, `annualInvestment`). Quand l'un d'eux change (par `ngModel` à chaque saisie),
le `computed` est marqué « à recalculer ». Il est recalculé à la prochaine lecture (ici par le
template, pour `[disabled]` et le `@if` du message), et sa valeur est mise en cache tant que ses
dépendances ne changent pas. Il n'y a donc rien à appeler à la main.
