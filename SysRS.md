# FlightWeather — System Requirements Specification

| Document control | Details |
|---|---|
| Document ID | FW-SYSRS-001 |
| Version | 1.0 |
| Status | Approved (2026-12-05) |
| Parent document | FW-URS-001 |
| Scope | MVP and future system capabilities |

## 1. Purpose

This document defines the system-level capabilities, operational requirements, interfaces and constraints required to satisfy the FlightWeather User Requirements Specification.

## 2. System definition

FlightWeather is a weather information and recreational drone flight-planning support system.

The system shall obtain meteorological information from external data providers, process the information according to defined drone profiles and assessment rules, and present understandable results through a web-based interface.

The system shall not control drone hardware or provide legal flight authorisation.

## 3. System boundaries

### Internal responsibilities

- Location selection.
- Weather data acquisition.
- Data validation and normalisation.
- Forecast presentation.
- Wind altitude analysis.
- Drone profile management.
- Meteorological assessment.
- Flight-window identification.
- User interface.
- Preference storage.
- Data availability and freshness reporting.

### External dependencies

- Meteorological data providers.
- Geographical search services.
- Device location services.
- Internet connectivity.
- Local hosting infrastructure.
- Private remote-access infrastructure.

## 4. System functional requirements

| ID | System requirement | Parent | Priority |
|---|---|---|---|
| SYS-001 | The system shall support access without application-specific user registration. | UR-001 | MUST |
| SYS-002 | The system shall obtain device location following user permission. | UR-002 | MUST |
| SYS-003 | The system shall support geographical location search and selection. | UR-003 | MUST |
| SYS-004 | The system shall obtain current meteorological information for the selected location. | UR-004 | MUST |
| SYS-005 | The system shall obtain hourly forecast information covering a rolling 72-hour period. | UR-005 | MUST |
| SYS-006 | The system shall obtain available wind speed, direction and gust information. | UR-006 | MUST |
| SYS-007 | The system shall obtain or transparently estimate wind conditions at supported altitudes. | UR-007 | MUST |
| SYS-008 | The system shall identify potentially favourable meteorological flight windows using defined assessment rules. | UR-008 | MUST |
| SYS-009 | The system shall maintain basic configurable drone profiles. | UR-009 | MUST |
| SYS-010 | The system shall provide an explainable meteorological assessment. | UR-010 | MUST |
| SYS-011 | The system shall support mobile and desktop web browsers. | UR-011 | MUST |
| SYS-012 | The system shall support private remote access through encrypted connections. | UR-012 | MUST |
| SYS-013 | The system shall identify data availability, freshness, source and estimation status. | UR-013 | MUST |
| SYS-014 | The system shall support normal personal use without additional mandatory paid services. | UR-014 | MUST |
| SYS-015 | The system shall distinguish weather assessments from legal and operational flight assessments. | UR-015 | MUST |
| SYS-016 | The system should retain user preferences between sessions. | UR-016 | SHOULD |

## 5. Meteorological data requirements

The system shall support the following variables, subject to provider availability:

| Variable | Requirement |
|---|---|
| Temperature | Current and hourly forecast |
| Apparent temperature | Where available |
| Wind speed | Current and hourly forecast |
| Wind direction | Current and hourly forecast |
| Wind gusts | Provider-supported measurements or forecasts |
| Precipitation | Current and hourly forecast |
| Precipitation probability | Where available |
| Visibility | Where available |
| Cloud coverage | Where available |
| Relative humidity | Where available |
| Dew point | Where available |
| Sunrise and sunset | Daily |
| Weather condition | Current and hourly forecast |

Wind information shall support multiple heights above ground level where provided by the selected meteorological source.

The system shall not represent estimated values as directly supplied meteorological data.

## 6. System safety requirements

| ID | Requirement |
|---|---|
| SYS-SAF-001 | Meteorological assessments shall not constitute legal flight authorisation. |
| SYS-SAF-002 | Missing critical data shall not produce an unconditional favourable assessment. |
| SYS-SAF-003 | Outdated information shall be clearly identified. |
| SYS-SAF-004 | Critical adverse conditions shall not be concealed by favourable unrelated conditions. |
| SYS-SAF-005 | Manufacturer limits and user-defined operating margins shall remain distinguishable. |
| SYS-SAF-006 | Forecast uncertainty and model limitations shall be communicated. |
| SYS-SAF-007 | The system shall not imply that a displayed altitude is legally authorised. |
| SYS-SAF-008 | The system shall not present unsupported gust estimates as provider-supplied values. |

## 7. Non-functional system requirements

| ID | Category | Requirement |
|---|---|---|
| SYS-NF-001 | Availability | The system shall operate when local hosting and required external services are available. |
| SYS-NF-002 | Reliability | External service failures shall be handled without application crashes. |
| SYS-NF-003 | Security | Initial deployment shall remain private and shall not require publicly exposed application ports. |
| SYS-NF-004 | Privacy | Location access shall require user permission. |
| SYS-NF-005 | Maintainability | Future capabilities shall be incorporable without replacing the complete system. |
| SYS-NF-006 | Interoperability | External provider data shall be handled through documented interfaces. |
| SYS-NF-007 | Usability | Essential meteorological information shall be accessible through a minimal navigation flow. |
| SYS-NF-008 | Performance | The system should display usable information within five seconds under agreed normal test conditions. |
| SYS-NF-009 | Portability | The system shall support local deployment and potential future public deployment. |
| SYS-NF-010 | Cost | MVP operation shall remain within approved infrastructure and data-service budgets. |

The five-second performance target is provisional and requires validation.

## 8. Operating environment

The initial system shall operate on existing personal hosting infrastructure.

Private remote access shall be provided through the existing or planned Tailscale environment using encrypted web access.

The system shall not require a publicly accessible domain or public hosting during the MVP.

The detailed hosting configuration shall be defined during architecture planning.

## 9. Future system capabilities

| ID | Capability | Parent |
|---|---|---|
| SYS-101 | Advanced drone profile management and assessment. | UR-101 |
| SYS-102 | Precipitation radar acquisition and visualisation. | UR-102 |
| SYS-103 | Multi-model weather comparison. | UR-103 |
| SYS-104 | Official Irish airspace and temporary restriction integration. | UR-104 |
| SYS-105 | Terrain and elevation processing. | UR-105 |
| SYS-106 | Battery and return-flight estimation. | UR-106 |
| SYS-107 | Geomagnetic activity acquisition. | UR-107 |
| SYS-108 | GNSS orbital prediction and geometry analysis. | UR-108 |
| SYS-109 | Preflight checklist management. | UR-109 |
| SYS-110 | Flight record management. | UR-110 |
| SYS-111 | Photographic planning calculations. | UR-111 |
| SYS-112 | Optional public deployment. | UR-112 |
| SYS-113 | Flight record import and normalisation. | UR-113 |

Future capabilities shall not be dependencies for MVP acceptance.

## 10. Verification

System verification shall include:

- External data acquisition tests.
- Location selection tests.
- Forecast coverage tests.
- Meteorological assessment tests.
- Missing and outdated data tests.
- Mobile and desktop compatibility tests.
- Private remote-access tests.
- Security and deployment configuration review.
- User acceptance testing.

## 11. Open decisions

- Meteorological and geographical data providers.
- Supported browser versions.
- Data freshness thresholds.
- Performance test conditions.
- Exact wind altitude coverage.
- Default drone operating margins.
- Hosting configuration.
- Data retention policy.

These decisions shall be resolved during technical discovery, requirements refinement or architecture planning.

## 12. Approval

Status: Approved — v1.0, 2026-12-05, by Agus (product owner), recorded in `DECISIONS.md` DSF-DEC-001 D-001. Requirement text and IDs unchanged from v0.1.

Approval shall establish the system requirements baseline before detailed architecture design.