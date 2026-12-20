# Rule review

Last reviewed on 20 December 2026. Rules are bundled with the release. They cannot detect changes published after that date.

## Immich

- [Updating Immich](https://docs.immich.app/install/upgrading/) describes the standard Compose workflow, release review and unsupported downgrades.
- [Backups](https://docs.immich.app/administration/backup-and-restore/) explains why database backups and media copies must be kept together. [Integrity](https://docs.immich.app/administration/system-integrity/) documents checks after migration.
- [Storage and hardware](https://docs.immich.app/install/requirements/) covers local database filesystems and the machine learning CPU requirement.
- [v3 migration](https://immich.app/blog/v3-migration) covers removed settings and the end of pgvecto.rs support. The active database extension is distinct from the libraries bundled in an image.
- [v4 migration](https://immich.app/blog/v4-migration) describes the mobile client rule, optional PostgreSQL 19 upgrade, model changes and cache recommendation.
- [Older releases](https://docs.immich.app/errors/) documents the intermediate start needed before v1.137.0 for earlier installations. VersionHop never generates a complete v1 upgrade path.

## Nextcloud Server

- [Upgrade procedure](https://docs.nextcloud.com/server/stable/admin_manual/maintenance/upgrade.html) covers point releases, mandatory major stops, apps, downtime and background migrations.
- [Built-in updater](https://docs.nextcloud.com/server/stable/admin_manual/maintenance/update.html) covers archive deployments. [Backup scope](https://docs.nextcloud.com/server/stable/admin_manual/maintenance/backup.html) describes the required components.
- [PHP compatibility](https://github.com/nextcloud/server/wiki/Releases-and-PHP-versions) supplies the matrix. Check each major including the starting one. A suggested common version must appear in every row of the requested route.
- [Nextcloud 35 changes](https://docs.nextcloud.com/server/stable/admin_manual/release_notes/upgrade_to_35.html) describes database and OS requirements. The tool flags a review rather than inferring your operating system.
- [Release schedule](https://github.com/nextcloud/server/wiki/Maintenance-and-Release-Schedule) informs the maintenance warning. Check current status before each upgrade.

## How to interpret results

A blocker means the supplied details require action or confirmation. Unknown setups cannot generate an upgrade sequence. Optional items are suggestions. A checkmark records review only and cannot resolve a blocker. Resolve the condition in the real installation and then update the setup.

When changing a rule, update the review date in the engine and interface. Test both the common path and a counterexample. Imports made with an earlier review date retain their setup and reset progress. New required fields may require a new plan.

## Manual acceptance checks

1. Load the downloaded HTML offline. Changing the setup should update the plan without any requests.
2. Check a blocker, save, reopen and verify that review progress survives and that the blocker remains visible.
3. Change the Immich source from v3 to v2, target v3 and then change the source back to v3. The target should change to v4 and the model setting should ask for confirmation.
4. Try a custom installation. No upgrade step should be generated.
5. Export JSON and import it in a different browser. Verify the version path and checked rows. Verify the expanded print output includes all sources.
6. Compare a v30 to v35 Nextcloud plan with the PHP compatibility table. Every major release must be listed and checked.
7. Check keyboard controls, both color themes, narrow widths and the saved plan list.

