# Deploying

[Documentation](README.md) › Deploying

How to build the app and host it.

## Contents

1. [Which version](#which-version)
2. [Building](#building)
3. [What the server needs to know](#what-the-server-needs-to-know)
4. [Hosting](#hosting)
5. [AWS Amplify](#aws-amplify)

## Which version

Use the newest Birth release that works with the anahita-services your
server runs. Each release says which version it needs. It says so at the
top of its changelog section and in its notes on GitHub ("Works with Anahita
Services v1.3.4 or later"). The web app has its own versions. The services lead, and
the web app follows (the user, 2026-11-09).

[www.anahita.io/releases](https://www.anahita.io/releases/) shows every
release, with its notes. It reads them from the changelogs by their headings
(`## v1.15.0 Birth, 2026-12-24`), so those headings keep their form.

The `main` branch goes with the services' `main`. It can call routes that
their last Birth release does not have. Build the tag, `v1.15.0` for example.
See
[Releases](https://github.com/anahitasocial/anahita-services/blob/main/docs/releases.md#with-anahita-web).

## Building

Set the [environment variables](configuration.md) **before** you build. The
build compiles them into the bundle, so each build works for one
installation only. In particular, set `REACT_APP_API_BASE_URL` to the public
address of your API, for example `https://api.example.com`.

Then build the app:

```sh
yarn install
yarn build
```

The result is a static site in `build/`: HTML, JavaScript, CSS and images. No
server-side code runs.

`DISABLE_ESLINT_PLUGIN=true` skips lint, and so makes production builds
faster. Lint has already run during development.

## What the server needs to know

The app and the API are usually on different domains, for example
`www.example.com` and `api.example.com`. Tell anahita-services the app's
address in the two places below. If you do not, signing in fails.

| Where | What |
| --- | --- |
| The gateway's `WEB_ORIGIN` setting | The app's origin, such as `https://www.example.com`. The gateway allows that one origin to call the API with the session cookie. See anahita-services' `docs/deploying.md` |
| The `anahita-web` OAuth client | Register `https://www.example.com/oauth/callback` as a redirect URI. An administrator can do this in the app, under **Settings › OAuth clients**. On a new installation, you can also add it to anahita-services' `auth-defaults/oauth_seed_clients.json` before the first run |

Serve both over HTTPS. The session is a cookie that the API's domain sets.
The browser sends it with the app's requests. Browsers send such a cookie
across sites only over HTTPS.

## Hosting

You can host the app in two ways.

### Through the web shell

anahita-services has a small server for the app, `web-shell`. It sends the
build's files. For every page, it sends `index.html` with that page's own
title, description and picture in it.

Because of this, a link to a profile or a post shows as that profile or
post. This is true when somebody pastes the link into a post on the
fediverse or Bluesky, into Slack or into a message. Those sites read the
page's tags and run no JavaScript. On a plain static host, every link to the
app looks the same.

Build the app. Then give the `build/` folder to the shell:

```sh
yarn build
cd ../anahita-services
make web_shell WEB_BUILD=/path/to/anahita-web/build
```

The shell answers on the web app's own host (`www.example.com`), not on the
API's. It needs no rewrite rule. Set `PUBLIC_WEB_URL` to that address.
Restart the shell after each new build. For everything else, see
anahita-services' `docs/web-shell.md`.

### On a static host

Any static host works: a CDN in front of object storage, nginx, Netlify, AWS
Amplify and so on. The app works the same. But every shared link shows the
server's own title and picture, for every page.

**Serve `index.html` for every path.** The app uses browser history, so a
link such as `/people/alice` is a real URL. When a path is not a file, the
host must answer with `index.html` and status 200. The app then routes the
path itself. If the host does not have that rule, a reload of any page other
than `/` returns the host's 404.

With nginx, for example:

```nginx
location / {
    try_files $uri /index.html;
}
```

Files in `build/static/` have content hashes in their names. You can cache
them for a long time. Do not cache `index.html`. Then each new build shows
immediately.

## AWS Amplify

Connect Amplify to the repository. Amplify then builds the app on every
push, with `amplify.yml`. It runs `yarn install`, then `yarn run build`, and
publishes `build/`.

- Set the [environment variables](configuration.md) in Amplify's settings
  instead of a `.env` file.
- Add a rewrite so every path serves `index.html`. In **Rewrites and
  redirects**, send `</^[^.]+$|\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|woff2|ttf|map|json|webp)$)([^.]+$)/>`
  to `/index.html` as a **200 (Rewrite)**.
- Tell the server the app's address, as
  [What the server needs to know](#what-the-server-needs-to-know) describes.
