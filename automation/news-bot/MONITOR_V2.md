# ApuDa News Monitor V2 (read-only)

## Scope

This monitor checks the static ApuDa news-data pipeline under public-site/news/data/. It does not claim to monitor WordPress blog posts at blog.apuda.app or social-network publication status. Those require separate WordPress and Metricool evidence adapters.

## State model

- HEALTHY: all required data files are present, fresh and consistent.
- DEGRADED: at least one source is stale, missing, inconsistent, partially collected or unreachable.
- NO_SIGNAL: no usable data file was returned; this is not the same as an empty publication queue.
- POLICY_OK: NCCN patient-first link-only policy is intact. It is not interpreted as a failed version update.

## Freshness thresholds

| Data | Maximum age |
|---|---:|
| News last-run.json | 36 hours |
| official-data.json | 7 days |
| official-notices.json | 72 hours |
| hira-updates.json | 72 hours |
| nccn-monitor.json | 72 hours |
| drug-archive.json | 7 days |

Thresholds are operational defaults and should be confirmed against the final collector schedule before production activation.

## Read-only guarantee

The module only reads JSON files and classifies their timestamps, counts, source states and report-date consistency. It does not publish, edit, delete, restart services, change credentials, or trigger collection jobs.
