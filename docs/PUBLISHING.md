# Publishing npm packages to GitHub, and installing them

This guide uses **`morphkit`** (this repository) as the example.
Swap in your own package name where you see it.

---

## The big picture

```mermaid
flowchart LR
    A["📦 Your package<br/>morphkit repo"] -->|npm publish| B[("🐙 GitHub Packages<br/>npm.pkg.github.com")]
    B -->|npm install| C["💻 Project A"]
    B -->|npm install| D["💻 Project B"]
    B -->|npm install| E["☁️ Vercel / CI build"]
```

There are only **two sides**:

| Side | What you do | What you need |
|---|---|---|
| 🚀 **Publish** (once per version) | Push the package to GitHub | A token that can **write** packages |
| 📥 **Install** (in every project) | Pull the package from GitHub | A token that can **read** packages |

> ⚠️ **GitHub always asks for a token, even to install a public package.**
> This is the most common surprise. Every project that installs the package needs a token.

---

## Part 1: One-time setup

### Step 1. Create a token

GitHub → your avatar → **Settings** → **Developer settings** → **Personal access tokens** → **Tokens (classic)** → **Generate new token (classic)**.

```
┌─────────────────────────────────────────────┐
│  New personal access token (classic)        │
│                                             │
│  Note:  npm-packages                        │
│  Expiration:  90 days                       │
│                                             │
│  Select scopes:                             │
│   ☑ write:packages   ← publish              │
│   ☑ read:packages    ← install              │
│   ☐ delete:packages  (only if you need it)  │
│   ☑ repo             ← only if repo private │
│                                             │
│            [ Generate token ]               │
└─────────────────────────────────────────────┘
          ↓
   ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxx   ← copy it now; GitHub shows it once
```

> Use a **classic** token. GitHub's npm registry does not accept fine-grained tokens.

Save it as an environment variable so you never paste it into a file:

```bash
# add to ~/.zshrc (or ~/.bashrc), then open a new terminal
export NPM_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### Step 2. Give the package a scoped name

GitHub only accepts names that start with **`@` + the GitHub owner name, in lowercase**.

```
   ❌  "name": "morphkit"
   ✅  "name": "@shivashirsath/morphkit"
          └──────┬──────┘ └──┬───┘
          GitHub owner     package
          (lowercase)      name
```

For an organization's repo, use the organization name instead (for example `@tekdi/morphkit`).

### Step 3. Point the package at GitHub

In `package.json` (repository root), change the name and add the three highlighted blocks:

```diff
 {
-  "name": "morphkit",
+  "name": "@shivashirsath/morphkit",
   "version": "1.0.0",
+  "repository": {
+    "type": "git",
+    "url": "https://github.com/ShivaShirsath/morphkit.git"
+  },
+  "publishConfig": {
+    "registry": "https://npm.pkg.github.com"
+  },
   "scripts": {
-    "build": "node scripts/build.mjs"
+    "build": "node scripts/build.mjs",
+    "prepublishOnly": "npm run build"
   },
   ...
 }
```

| Field | Why it is there |
|---|---|
| `name` with `@scope/` | GitHub refuses unscoped names |
| `repository` | Links the package to this repo, so it shows on the repo page |
| `publishConfig.registry` | Sends `npm publish` to GitHub instead of npmjs.com |
| `prepublishOnly` | Builds `dist/` automatically before every publish |

---

## Part 2: Publish

You can publish **by hand** from your laptop, or **automatically** with GitHub Actions. Pick one.

### Option A: Publish by hand

```mermaid
flowchart LR
    A["1️⃣ Add .npmrc"] --> B["2️⃣ Bump version"] --> C["3️⃣ npm publish"] --> D["✅ Live on GitHub"]
```

**1️⃣ Add `.npmrc`** at the repository root (safe to commit: it holds a variable name, not the token):

```ini
@shivashirsath:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NPM_TOKEN}
```

**2️⃣ Bump the version.** GitHub will not accept the same version twice.

```bash
npm version patch      # 1.0.0 → 1.0.1
```

| Command | Before | After | Use it for |
|---|---|---|---|
| `npm version patch` | 1.0.0 | 1.0.**1** | Bug fixes |
| `npm version minor` | 1.0.0 | 1.**1**.0 | New features, nothing breaks |
| `npm version major` | 1.0.0 | **2**.0.0 | Changes that break existing users |

**3️⃣ Publish:**

```bash
npm publish
```

What success looks like:

```
npm notice 📦  @shivashirsath/morphkit@1.0.1
npm notice Tarball Contents
npm notice 12.4kB src/tokens.css
npm notice ...
npm notice Publishing to https://npm.pkg.github.com
+ @shivashirsath/morphkit@1.0.1        ← ✅ done
```

The package now appears on GitHub under the repo's **Packages** section (right-hand sidebar).

### Option B: Publish automatically with GitHub Actions (recommended for teams)

You create a **GitHub Release**; GitHub publishes the package for you. No personal token is needed, because Actions has its own built-in `GITHUB_TOKEN`.

```mermaid
sequenceDiagram
    actor You
    participant GH as GitHub
    participant CI as GitHub Actions
    participant Reg as GitHub Packages
    You->>You: npm version patch, git push
    You->>GH: Create Release v1.0.1
    GH->>CI: Start "Publish package" workflow
    CI->>CI: npm ci, npm run build
    CI->>Reg: npm publish
    Reg-->>You: ✅ @shivashirsath/morphkit@1.0.1
```

Create `.github/workflows/publish.yml` in this repository:

```yaml
name: Publish morphkit

on:
  release:
    types: [published]     # runs when you publish a Release on GitHub

jobs:
  publish:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write      # lets GITHUB_TOKEN publish
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 22
          registry-url: https://npm.pkg.github.com
          scope: '@shivashirsath'

      - run: npm install
      - run: npm publish
        env:
          NODE_AUTH_TOKEN: ${{ secrets.GITHUB_TOKEN }}   # built in, nothing to set up
```

Then, each time you want to release:

```bash
npm version patch            # bumps package.json
git push --follow-tags       # pushes the commit and the tag
```

GitHub → **Releases** → **Draft a new release** → pick the tag → **Publish release**. Watch it run in the **Actions** tab.

---

## Part 3: Install in a project

```mermaid
flowchart LR
    A["1️⃣ Add .npmrc<br/>to the project"] --> B["2️⃣ Set NPM_TOKEN"] --> C["3️⃣ npm install"] --> D["4️⃣ import it"]
```

**1️⃣ Add `.npmrc`** at the root of the project that will use the package (next to its `package.json`):

```ini
@shivashirsath:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NPM_TOKEN}
```

This tells npm: *"anything starting with `@shivashirsath/` comes from GitHub; everything else still comes from npmjs.com."*

```
npm install
   │
   ├── react, vite, …              ──► registry.npmjs.org   (as usual)
   │
   └── @shivashirsath/morphkit     ──► npm.pkg.github.com   (uses NPM_TOKEN)
```

**2️⃣ Make sure `NPM_TOKEN` is set** (a token with `read:packages`; see Part 1, Step 1).

**3️⃣ Install:**

```bash
npm install @shivashirsath/morphkit          # latest
npm install @shivashirsath/morphkit@1.0.1    # a specific version
```

Your `package.json` now has:

```json
"dependencies": {
  "@shivashirsath/morphkit": "^1.0.1"
}
```

**4️⃣ Use it:**

```js
// the import path is the package name + a path listed under "exports" in its package.json
import '@shivashirsath/morphkit/tokens.css';
import '@shivashirsath/morphkit/components.css';
```

### Installing on Vercel or in CI

Your laptop has `NPM_TOKEN`, but build servers do not. Give it to them too:

| Where the build runs | What to do |
|---|---|
| **Vercel** | Project → **Settings** → **Environment Variables** → add `NPM_TOKEN` = your token. Vercel reads the committed `.npmrc`. |
| **GitHub Actions, same repo as the package** | Set `NPM_TOKEN: ${{ secrets.GITHUB_TOKEN }}` on the install step and add `permissions: packages: read`. |
| **GitHub Actions, a different repo** | On the package's page → **Package settings** → **Manage Actions access** → add that repo. Then the same as above. |
| **Netlify, Render, others** | Add an environment variable `NPM_TOKEN` in their dashboard. |

Example install step in another repo's workflow:

```yaml
permissions:
  contents: read
  packages: read
steps:
  - uses: actions/checkout@v4
  - uses: actions/setup-node@v4
    with: { node-version: 22 }
  - run: npm ci
    env:
      NPM_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

### Updating to a newer version

```bash
npm outdated                                  # shows what is behind
npm install @shivashirsath/morphkit@latest    # move to the newest
```

---

## Cheat sheet

```
┌──────────────────────── PUBLISH ────────────────────────┐   ┌──────────────────────── INSTALL ────────────────────────┐
│                                                          │   │                                                          │
│  package.json                                            │   │  .npmrc  (project root)                                  │
│    "name": "@shivashirsath/morphkit"                     │   │    @shivashirsath:registry=https://npm.pkg.github.com    │
│    "publishConfig": {                                    │   │    //npm.pkg.github.com/:_authToken=${NPM_TOKEN}         │
│      "registry": "https://npm.pkg.github.com" }          │   │                                                          │
│                                                          │   │  export NPM_TOKEN=ghp_…   (read:packages)                │
│  .npmrc  (same as install side)                          │   │                                                          │
│  export NPM_TOKEN=ghp_…   (write:packages)               │   │  npm install @shivashirsath/morphkit                     │
│                                                          │   │                                                          │
│  npm version patch  →  npm publish                       │   │  import '@shivashirsath/morphkit/tokens.css'             │
└──────────────────────────────────────────────────────────┘   └──────────────────────────────────────────────────────────┘
```

---

## When something goes wrong

| Error you see | What it means | Fix |
|---|---|---|
| `401 Unauthorized` | No token, or npm cannot see it | Check `echo $NPM_TOKEN` prints something; open a new terminal after editing `~/.zshrc` |
| `403 Forbidden` on publish | Token cannot write, or the scope is not yours | Token needs `write:packages`; scope must be your GitHub owner name in **lowercase** |
| `404 Not Found` on install | npm looked on npmjs.com, or you have no access | Check the `.npmrc` scope line matches the package's scope exactly |
| `409 Conflict` / `cannot publish over existing version` | That version is already published | Run `npm version patch` and publish again |
| `name must be scoped` | Package name has no `@owner/` | Rename it, see Part 1, Step 2 |
| Works locally, fails on Vercel/CI | The server has no `NPM_TOKEN` | Add the environment variable, see "Installing on Vercel or in CI" |

---

## Rules to remember

1. 🔑 **Never commit the token itself.** Commit `.npmrc` with `${NPM_TOKEN}`; keep the real value in an environment variable or a secret.
2. 🏷️ **Scope = GitHub owner, lowercase.** `@shivashirsath/…` for a personal repo, `@<org>/…` for an organization.
3. 🔢 **Every publish needs a new version number.**
4. 🔒 **Installing always needs a token**, on every machine and server that runs `npm install`.
