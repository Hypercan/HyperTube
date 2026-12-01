-- Keşif araması can be turned off per Hedef; yenileme skips those.
alter table goals add column discovery_enabled boolean not null default true;
