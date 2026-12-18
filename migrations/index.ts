import * as migration_20260711_120635_initial from './20260711_120635_initial';
import * as migration_20261010_155839_careers from './20261010_155839_careers';
import * as migration_20261010_163000_careers_initial_vacancies from './20261010_163000_careers_initial_vacancies';
import * as migration_20261010_165355_nav_links from './20261010_165355_nav_links';
import * as migration_20261208_160000_careers_partnership_development from './20261208_160000_careers_partnership_development';
import * as migration_20261218_161623_user_roles from './20261218_161623_user_roles';
import * as migration_20261218_162401_payload_upgrade from './20261218_162401_payload_upgrade';
import * as migration_20261218_163931_media_object_key from './20261218_163931_media_object_key';

export const migrations = [
  {
    up: migration_20260711_120635_initial.up,
    down: migration_20260711_120635_initial.down,
    name: '20260711_120635_initial',
  },
  {
    up: migration_20261010_155839_careers.up,
    down: migration_20261010_155839_careers.down,
    name: '20261010_155839_careers',
  },
  {
    up: migration_20261010_163000_careers_initial_vacancies.up,
    down: migration_20261010_163000_careers_initial_vacancies.down,
    name: '20261010_163000_careers_initial_vacancies',
  },
  {
    up: migration_20261010_165355_nav_links.up,
    down: migration_20261010_165355_nav_links.down,
    name: '20261010_165355_nav_links',
  },
  {
    up: migration_20261208_160000_careers_partnership_development.up,
    down: migration_20261208_160000_careers_partnership_development.down,
    name: '20261208_160000_careers_partnership_development',
  },
  {
    up: migration_20261218_161623_user_roles.up,
    down: migration_20261218_161623_user_roles.down,
    name: '20261218_161623_user_roles',
  },
  {
    up: migration_20261218_162401_payload_upgrade.up,
    down: migration_20261218_162401_payload_upgrade.down,
    name: '20261218_162401_payload_upgrade',
  },
  {
    up: migration_20261218_163931_media_object_key.up,
    down: migration_20261218_163931_media_object_key.down,
    name: '20261218_163931_media_object_key',
  },
];
