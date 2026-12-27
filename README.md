# Vue Frontend Template

A starting point for web apps with Vue, [Vuetify](https://vuetifyjs.com), Vite and TypeScript. It is made to work with
[TSProject](https://github.com/Joe2091/TSProject), the matching backend template, and can be
pointed at any other REST API.

**Included:** Vuetify components, page navigation, a typed connection to the backend, loading and error states,
forms that show the backend's validation messages, light and dark colours, tests, linting and
GitHub Actions checks.

**Left for you to add:** login and hosting.

**Contents:**
[Start a new project](#start-a-new-project) ·
[Run it](#run-it) ·
[How it is laid out](#how-it-is-laid-out) ·
[Make the example yours](#make-the-example-yours) ·
[Components and styling](#components-and-styling) ·
[When the backend changes](#when-the-backend-changes) ·
[Swap a part](#swap-a-part) ·
[Putting it online](#putting-it-online)

## Start a new project

You need [Node.js](https://nodejs.org) 24 or newer. The examples below call the new project
`my-app`.

### 1. Copy the template

**On GitHub:** press **Use this template → Create a new repository**, name it `my-app`, then
clone it. Your project starts with a clean history.

> The button only appears once this repository is marked as a template: **Settings → General
> → Template repository**. You do that once.

**With the GitHub CLI:**

```bash
gh repo create my-app --template Joe2091/vuefrontend --private --clone
```

**Without GitHub:**

```bash
git clone --depth 1 https://github.com/Joe2091/vuefrontend.git my-app
```

Then, inside `my-app`, replace the template's history with your own:

```bash
rm -rf .git && git init --initial-branch=main
```

### 2. Rename it

Run these inside your new project. `name` must be lowercase with no spaces. `displayName` is
what people see, so write it however you like.

```bash
npm pkg set name=my-app displayName="My App" version=0.1.0 description="What my app does"
```

```bash
npm install
```

This is everywhere the project's name appears:

| Where                        | How it changes                             |
| ---------------------------- | ------------------------------------------ |
| `package.json`               | `npm pkg set`, above                       |
| `package-lock.json`          | `npm install`, above                       |
| Page header and browser tab  | Automatic, from `displayName`              |
| `README.md`                  | By hand: change the title and introduction |
| GitHub repository and folder | You chose them in step 1                   |

The icon in the browser tab is `public/favicon.svg`.

### 3. Finish up

- [ ] Run `npm run check`. Everything should pass before you change anything.
- [ ] In this README, delete this "Start a new project" section.
- [ ] [Rename or remove the example](#make-the-example-yours) `users` feature.
- [ ] Add a `LICENSE` file if the project will be public.
- [ ] Commit.

### Renaming a project later

Repeat step 2. If you also rename the repository on GitHub, point your copy at the new
address:

```bash
git remote set-url origin https://github.com/YOUR-NAME/NEW-NAME.git
```

## Run it

First start the backend, in its own folder and terminal. See
[its README](https://github.com/Joe2091/TSProject#run-it). Then, in this folder:

```bash
npm install
```

```bash
npm run dev
```

The app is at <http://localhost:5173>, and changes appear as you save. Calls to `/api` are
passed on to the backend at `http://127.0.0.1:3000`. If yours is somewhere else, copy
`.env.example` to `.env` and change `BACKEND_URL`.

| Command                 | What it does                                              |
| ----------------------- | --------------------------------------------------------- |
| `npm run dev`           | Run the app and update it as you save                     |
| `npm run check`         | Format, lint, types and tests, as CI does                 |
| `npm test`              | Run the tests once (`npm run test:watch` to keep running) |
| `npm run test:coverage` | Run the tests and report what they don't cover            |
| `npm run format`        | Fix formatting                                            |
| `npm run api:generate`  | Update the API types from the running backend             |
| `npm run build`         | Build the files to put online, in `dist/`                 |
| `npm run preview`       | Try the built version on your machine                     |

## How it is laid out

```text
src/
  main.ts                starts the app
  App.vue                puts the layout around every page
  routes.ts              every page and its address
  api/
    schema.d.ts          generated from the backend; don't edit
    client.ts            the one connection to the backend
    errors.ts            turns failures into messages people can read
  features/
    home/                the home page
    users/               the example feature
      UsersPage.vue        the page
      UserForm.vue         the form
      UserList.vue         the list
      users.api.ts         loading and saving  ← only this file calls the backend
  shared/                layout, text field, error messages
    vuetify.ts             colours and settings for the whole app
tests/                   follows the same layout as src/
```

Data flows **backend → `users.api.ts` → components**. Components never call the backend
themselves, so the API and the look can change separately. `npm run lint` fails if a component
breaks that rule.

Tests use the app the way a person does: they read the screen, type and click. A fake API
answers them, so they don't need the backend running.

## Make the example yours

### Rename `users` to your own feature

This turns `users` into `products`. For another name, change `product` and `Product`
throughout. The backend needs the same feature first: follow
[the same steps in its README](https://github.com/Joe2091/TSProject#make-the-example-yours).
Run these in Bash or Zsh (on Windows, Git Bash) with your work committed, so you can undo it.

Rename the folders:

```bash
git mv src/features/users src/features/products && git mv tests/features/users tests/features/products
```

Rename the files:

```bash
for file in $(git ls-files src/features/products tests/features/products); do new="$(dirname "$file")/$(basename "$file" | sed 's/User/Product/g; s/user/product/g')"; [ "$file" = "$new" ] || git mv "$file" "$new"; done
```

Rename everything inside them, and everywhere that uses them:

```bash
git ls-files src/routes.ts src/shared/AppLayout.vue src/features tests/app.test.ts tests/features | xargs perl -pi -e 's/USER/PRODUCT/g; s/User(?!Event|-event)/Product/g; s/user(?!Event|-event)/product/g'
```

With the renamed backend running, update the API types and check the result:

```bash
npm run api:generate && npm run format && npm run check
```

The page is now at `/products`. When you change the fields in the backend, run
`npm run api:generate` again and `npm run typecheck` points you to what needs updating.

### Add another page

1. Create a folder in `src/features/` with a component that puts its contents inside
   `<app-page title="…">…</app-page>`.
2. Give it an address in `src/routes.ts`.
3. Add a link in `src/shared/AppLayout.vue`.

If it needs data, add a `*.api.ts` file like `src/features/users/users.api.ts`.

### Remove the example

1. Delete `src/features/users` and `tests/features/users`.
2. Delete the lines that mention users in `src/routes.ts`, `src/shared/AppLayout.vue` and
   `src/features/home/HomePage.vue`.
3. Run `npm run check`.

## Components and styling

The components come from [Vuetify](https://vuetifyjs.com/en/components/all/). Use any of them in
a template straight away, with no import. Only the ones you use end up in the built app:

```vue
<v-btn color="primary">Save</v-btn>
```

- **Change the look of everything:** edit `src/shared/vuetify.ts`. It holds the
  [theme colours](https://vuetifyjs.com/en/features/theme/) and the
  [default settings](https://vuetifyjs.com/en/features/global-configuration/) of each component.
- **Style one thing:** use Vuetify's
  [spacing](https://vuetifyjs.com/en/styles/spacing/) and other classes, such as
  `class="mt-4"`, or a `<style scoped>` block in the component.
- **Dark mode** follows the visitor's device. To always use one, change `defaultTheme`.
- **Icons:** import them from `@mdi/js`, as `src/shared/PageLinks.vue` does. Find names at
  [Material Design Icons](https://pictogrammers.com/library/mdi/).
- **Text fields:** use `src/shared/TextField.vue` instead of `<v-text-field>`. It also tells
  screen readers when a value is invalid, which Vuetify doesn't.

## When the backend changes

The types in `src/api/schema.d.ts` come from the backend's own description of its API. With the
backend running and `DOCS_ENABLED=true` in its `.env`, run:

```bash
npm run api:generate
```

```bash
npm run typecheck
```

If a change breaks the frontend, for example a renamed field, the second command shows the
exact lines to fix. Commit the updated file.

## Swap a part

| To change                      | Edit                                                                                                                           |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| Colours and component settings | `src/shared/vuetify.ts`                                                                                                        |
| Font                           | `src/shared/styles.css`, and its import in `src/main.ts`                                                                       |
| Buttons, fields, layout        | The components in `src/shared/`. Pages use these, so another component library would replace what is inside them               |
| The backend                    | `src/api/` and each feature's `*.api.ts`. For another API with an OpenAPI description, change `api:generate` in `package.json` |
| How data is loaded             | Each feature's `*.api.ts`, and `src/shared/query-client.ts`                                                                    |

## Putting it online

`npm run build` creates plain files in `dist/` that any web host can serve. Set up two things:

1. **One address for both.** Send requests starting with `/api` to the backend, and everything
   else to these files. Most hosts call this a rewrite or a proxy rule. The backend doesn't
   accept browser calls from a different address.
2. **Unknown addresses open the app.** Serve `index.html` for any address that isn't a file, or
   refreshing `/users` shows a "not found" error.

Before other people use it:

- [ ] **Add login.** In the template, anyone who can open the app can see and add users.
- [ ] Use HTTPS. Most hosts set it up for you.
- [ ] [Add a database](https://github.com/Joe2091/TSProject/blob/main/docs/adding-a-database.md)
      to the backend. Until then, all data is lost when it restarts.
- [ ] Set `TRUST_PROXY` in the backend, or all visitors share one rate limit.

Nothing in `src/` is secret: everything there is sent to the visitor's browser. Keep passwords
and API keys in the backend.

## Good to know

- TypeScript stays on version 6 until the linter, `typescript-eslint`, supports version 7.
- `package.json` has two `overrides` entries. `openapi-typescript` only lists TypeScript 5, though
  it works with 6. `js-beautify`, part of the test tools, asks for versions with known security
  problems. Remove each entry once the package no longer needs it.
- `src/main.ts` uses Vue Router's `scrollBehavior`, which is marked as deprecated. Its replacement
  is still experimental, so switch once that is final.
