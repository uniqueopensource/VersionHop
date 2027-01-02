<div align="center">

<h1>VersionHop</h1>

**Plan an Immich or Nextcloud upgrade on your own computer.**

Find the releases to visit, see which settings need attention and export a checklist.

[Download the offline planner](https://github.com/uniqueopensource/VersionHop/raw/refs/heads/main/dist/index.html) · [Watch the 34-second demo](docs/VersionHop.mp4) · [Read the captions](docs/VersionHop.vtt) · [Review the rules](RULES.md)

[![Docker pulls](https://img.shields.io/docker/pulls/uniqueoss/versionhop?logo=docker&logoColor=white&label=docker%20pulls&color=2496ED)](https://hub.docker.com/r/uniqueoss/versionhop)
[![GitHub stars](https://img.shields.io/github/stars/uniqueopensource/VersionHop?logo=github&label=stars&color=F5B301)](https://github.com/uniqueopensource/VersionHop/stargazers)
[![License](https://img.shields.io/badge/license-MIT-2EA44F)](LICENSE)

</div>

One command downloads the planner and opens it in your browser. Nothing to install.

**Windows (PowerShell)**

```powershell
irm https://raw.githubusercontent.com/uniqueopensource/VersionHop/main/dist/index.html -OutFile VersionHop.html; ii VersionHop.html
```

**macOS (Terminal)**

```sh
curl -fsSLo VersionHop.html https://raw.githubusercontent.com/uniqueopensource/VersionHop/main/dist/index.html && open VersionHop.html
```

**Linux (Terminal)**

```sh
curl -fsSLo VersionHop.html https://raw.githubusercontent.com/uniqueopensource/VersionHop/main/dist/index.html && xdg-open VersionHop.html
```

[![VersionHop demo showing an Immich v3 to v4 upgrade with two blockers, an incomplete photo backup and a v2 phone.](docs/VersionHop.jpg)](docs/VersionHop.mp4)

## Open VersionHop

Download the HTML file and open it in a modern browser. If you downloaded the source archive, open `dist/index.html`. The file includes the code, fonts and rule summaries. Only the external references need an internet connection. You can use the planner without an installation, account, API key or running server.

## Try it

1. Start with the Immich example. The database has a backup, the photos do not, and someone still uses a v2 mobile app.
2. Select **Database and media** and **v3** as the oldest client. Both example blockers disappear. The PostgreSQL 19 migration remains optional for Immich v4.
3. Select **Nextcloud**. The v32 to v35 example includes stops at v33 and v34. Change PHP from 8.2 to 8.3 to see the compatibility warning change.
4. Open a checklist row for the reasoning and a link to the relevant documentation. A checkmark records your review. Updating a setting resets progress and recalculates blockers.

Use **Save plan** to keep the setup and reviewed steps in the current browser. Save again after making changes. Use **Export** to copy Markdown, download Markdown or JSON, or print a checklist. Choose **Saved plans** and **Import JSON** on another device to reopen a JSON export. Imports use the current rules and discard old checkmarks when the review date changes.

Browser storage can be restricted in private windows and may differ across file locations. Export JSON for a durable copy. A plan name belongs to the local browser only. The JSON includes the setup and task identifiers. Inspect it before sharing.

## Run with Docker

Print the example Immich checklist without Node.js:

```sh
docker run --rm uniqueoss/versionhop
```

Add `--example nextcloud` for the other example.

## Coverage

| Application | Supported scope | Limits |
| --- | --- | --- |
| Immich | Standard Docker Compose with the bundled database. v2 to v3, v3 to v4 and a staged v2 to v4 plan. | v1 gets a limited note about the intermediate schema migration. Custom deployments require manual review. |
| Nextcloud Server | Archive installations, including the built-in updater. Forward major upgrades from 30 through 35 and PHP 8.1 through 8.5. | Docker, AIO, Snap and provider-managed installs require their own instructions. |

VersionHop plans major releases. It does not inspect servers, run commands, access credentials, install updates or verify backups. It cannot establish that a specific setup is safe to upgrade. Inspect the actual versions, verify recovery, read the release notes and check custom components. Maintenance status and exact patches can change after the review date.

The Immich v2 to v4 route uses v3 as a conservative planning choice. Nextcloud requires sequential major upgrades. Blockers include conservative project policies such as an unknown or incomplete backup. All selections initially show example values. Replace them with your own.

## Develop without dependencies

Use Node.js 20 or later. No package installation is necessary.

```sh
node tools/build.cjs
npm test
node bin/versionhop.cjs --example immich
node bin/versionhop.cjs --json --example nextcloud > plan.json
node bin/versionhop.cjs plan.json > checklist.md
```

The CLI also accepts a browser export, a plain setup object or a dash for standard input. It returns 0 for a generated report, even when blockers exist, and 2 for invalid input. Inspect the JSON report's `manualReview` and `progress.blockers` fields. Never use the return code as permission to start an upgrade.

- `src/engine.js` contains source links, supported inputs, rules, validation and Markdown export.
- `src/view.js` manages accessible controls, progress, local storage and file handling.
- `src/index.html` and `src/styles.css` define the interface. Edit the sources and run the build to refresh the single offline HTML file.
- `tests/planner.test.cjs` covers conditional controls, supported routes, special cases, exports and the CLI.
- `python3 tools/release.py` creates the offline source archive in `dist/`. The Vercel configuration builds the same single HTML page with Node.js.

## Contribute a rule

Read [the rule notes](RULES.md). Include the official source, starting version, destination, affected setup and review date. Add a test for the affected configuration and a second test that stays unaffected. Use a made-up example. Omit private paths, personal information and credentials.

## License

VersionHop is an independent [UniqueOSS](https://uniqueoss.com/) project under the [MIT license](LICENSE). The bundled Inter typeface is provided under the [SIL Open Font License](assets/InterLicense.txt). Immich and Nextcloud names identify compatible applications. Their projects do not sponsor or endorse this tool.

<!-- CONTRIBUTORS:START -->
<h2>Contributors <a href="https://github.com/uniqueopensource/VersionHop/graphs/contributors"><img src="https://raw.githubusercontent.com/uniqueopensource/VersionHop/main/.github/contributors/count.svg" alt="3" height="20" align="top"/></a></h2>
<p>
  <a href="https://github.com/KPhanindraReddy" title="KPhanindraReddy"><img src="https://raw.githubusercontent.com/uniqueopensource/VersionHop/main/.github/contributors/kphanindrareddy.svg" width="40" height="40" alt="KPhanindraReddy"/></a>
  <a href="https://github.com/claude" title="claude"><img src="https://raw.githubusercontent.com/uniqueopensource/VersionHop/main/.github/contributors/claude.svg" width="40" height="40" alt="claude"/></a>
  <a href="https://github.com/durgeshmatam" title="durgeshmatam"><img src="https://raw.githubusercontent.com/uniqueopensource/VersionHop/main/.github/contributors/durgeshmatam.svg" width="40" height="40" alt="durgeshmatam"/></a>
</p>
<!-- CONTRIBUTORS:END -->
