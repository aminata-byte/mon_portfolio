# Contrats des actions et interfaces HTTP

## 1. Règles
- Chaque mutation CMS vérifie session, rôle ADMIN, schéma d'entrée et règle métier côté serveur.
- Les Server Actions ne sont pas publiques par nature : elles restent accessibles comme points d'entrée et doivent être sécurisées.
- Les Route Handlers sont réservés aux interfaces HTTP nécessaires.
- Les réponses publiques n'exposent jamais les champs internes, statuts privés ou métadonnées de sécurité.

## 2. Actions CMS indicatives
| Module | Opérations |
|---|---|
| Projects | list, getById, createDraft, update, publish, unpublish, archive, delete, reorder |
| Skills | list, create, update, delete, reorder |
| Experiences | list, create, update, delete, reorder, toggleVisibility |
| Education | list, create, update, delete, reorder, toggleVisibility |
| About | getSettings, updateContent |
| Messages | list, get, markRead, archive, delete |
| Media | requestUpload, confirmUpload, deleteUnused |
| Resume | getCurrent, replace, deactivate |
| Settings | get, update |

Noms finaux et signatures seront définis lors de l'implémentation. Éviter de créer des endpoints REST internes en doublon des Server Actions.

## 3. Route publique contact
`POST /api/contact`
Entrée : `{ name, email, subject?, message, website? }` où `website` est un champ honeypot masqué.
- Valider longueurs, format email et taille du message.
- Appliquer limitation de débit par IP/hachage ou mécanisme du fournisseur d'hébergement ; ne pas conserver l'IP brute plus longtemps que nécessaire.
- Rejeter les payloads anormaux et le honeypot sans révéler la règle anti-spam.
- Enregistrer le message en `UNREAD`.
- Réponse générique de succès afin de limiter l'énumération et le spam ; erreur contrôlée en cas de panne.
- Ne pas envoyer de mail en V1 tant que le fournisseur email n'est pas décidé.

## 4. Cache et revalidation
Après publication/modification d'un projet, revalider les pages et tags associés. Les pages CMS doivent lire les données fraîches. Les contenus privés ne doivent jamais être mis en cache publiquement.
