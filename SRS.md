# FlightWeather — Software Requirements Specification

| Document control | Details |
|---|---|
| Document ID | FW-SRS-001 |
| Version | 1.0 |
| Status | Approved (2026-12-05) |
| Parent documents | FW-URS-001, FW-SYSRS-001 |
| Scope | MVP software requirements and future extensions |

## 1. Purpose

This document defines the functional and non-functional software requirements for FlightWeather.

It specifies expected behaviour without prescribing programming languages, frameworks, libraries or detailed software architecture.

## 2. Product scope

The MVP shall provide a responsive web application for reviewing current meteorological conditions, hourly forecasts, wind conditions at different altitudes and potentially favourable drone flight windows.

The software shall support global meteorological coverage, subject to data-provider availability.

## 2a. Priority convention

This document has no priority column. Per DSF-DEC-001 D-001: requirements stated with **shall** are **MUST** (mandatory for MVP release); requirements stated with **should** are **SHOULD** (tracked and dispositioned, not release-blocking). SHOULD items in this version: SRS-DAT-006, SRS-DAT-007, SRS-NF-008. Section 5 items are **FUTURE**.

## 3. Functional requirements

### 3.1 Location management

| ID | Requirement | Parent |
|---|---|---|
| SRS-LOC-001 | The software shall request device location only following user permission. | SYS-002 |
| SRS-LOC-002 | The software shall support manual geographical searches. | SYS-003 |
| SRS-LOC-003 | Search results shall distinguish locations with similar names. | SYS-003 |
| SRS-LOC-004 | The software shall display the currently selected location. | SYS-003 |
| SRS-LOC-005 | Changing location shall trigger retrieval of the corresponding meteorological information. | SYS-004 |
| SRS-LOC-006 | If location permission is denied or unavailable, manual location selection shall remain functional. | SYS-002 |
| SRS-LOC-007 | The software shall associate forecast data with the selected location and applicable time zone. | SYS-005 |

### 3.2 Weather dashboard

| ID | Requirement | Parent |
|---|---|---|
| SRS-WEA-001 | The software shall retrieve and display current meteorological conditions. | SYS-004 |
| SRS-WEA-002 | The software shall display temperature, wind, gusts, precipitation, visibility, humidity and cloud coverage where available. | SYS-004, SYS-006 |
| SRS-WEA-003 | The software shall display sunrise and sunset information where available. | SYS-004 |
| SRS-WEA-004 | The software shall display meteorological units alongside numerical values. | SYS-004 |
| SRS-WEA-005 | The software shall identify the meteorological data source. | SYS-013 |
| SRS-WEA-006 | The software shall display the time of the latest successful data retrieval. | SYS-013 |
| SRS-WEA-007 | Unavailable values shall be identified rather than replaced with zero or fabricated values. | SYS-013 |
| SRS-WEA-008 | The software shall allow the user to refresh meteorological information. | SYS-004 |

### 3.3 Forecast management

| ID | Requirement | Parent |
|---|---|---|
| SRS-FCT-001 | The software shall display hourly forecasts for the next 72 hours where available. | SYS-005 |
| SRS-FCT-002 | The software shall allow selection of individual forecast hours. | SYS-005 |
| SRS-FCT-003 | Selecting a forecast hour shall update the relevant weather information. | SYS-005 |
| SRS-FCT-004 | The software shall display forecast times using the selected location's local time zone. | SYS-005 |
| SRS-FCT-005 | The software shall identify incomplete forecast coverage. | SYS-013 |
| SRS-FCT-006 | The software shall communicate the limitations of longer-range forecasts. | SYS-SAF-006 |

### 3.4 Wind analysis

| ID | Requirement | Parent |
|---|---|---|
| SRS-WND-001 | The software shall display wind speed at available provider-supported altitudes. | SYS-007 |
| SRS-WND-002 | The software shall display wind direction at available provider-supported altitudes. | SYS-007 |
| SRS-WND-003 | The software shall distinguish sustained wind from wind gusts. | SYS-006 |
| SRS-WND-004 | The software shall identify interpolated altitude values as estimates. | SYS-007 |
| SRS-WND-005 | The software shall not fabricate unsupported gust values at altitude. | SYS-SAF-008 |
| SRS-WND-006 | Wind direction shall use a documented and consistent meteorological convention. | SYS-006 |
| SRS-WND-007 | The software shall update altitude-specific wind information when the selected forecast hour changes. | SYS-007 |
| SRS-WND-008 | Displayed wind altitudes shall not be presented as authorised flight heights. | SYS-SAF-007 |

### 3.5 Drone profiles

| ID | Requirement | Parent |
|---|---|---|
| SRS-DRN-001 | The software shall support a basic configurable drone profile. | SYS-009 |
| SRS-DRN-002 | A profile shall support manufacturer, model, wind limits, temperature limits and precipitation restrictions. | SYS-009 |
| SRS-DRN-003 | The software shall distinguish manufacturer specifications from user-defined limits. | SYS-SAF-005 |
| SRS-DRN-004 | The software shall validate profile inputs before applying assessment rules. | SYS-009 |
| SRS-DRN-005 | Changing the active drone profile shall trigger reassessment of the available forecast. | SYS-010 |
| SRS-DRN-006 | Missing critical profile information shall produce an incomplete assessment. | SYS-SAF-002 |
| SRS-DRN-007 | Preconfigured manufacturer specifications shall include their source. | SYS-SAF-005 |

### 3.6 Meteorological assessment

| ID | Requirement | Parent |
|---|---|---|
| SRS-ASM-001 | The software shall evaluate weather information against the active drone profile. | SYS-010 |
| SRS-ASM-002 | Assessment results shall use defined and documented rules. | SYS-010 |
| SRS-ASM-003 | The software shall support favourable, caution, unfavourable and insufficient-data assessment states. | SYS-010, SYS-SAF-002 |
| SRS-ASM-004 | Each assessment shall include the reasons supporting its result. | SYS-010 |
| SRS-ASM-005 | A critical adverse condition shall not be overridden by unrelated favourable conditions. | SYS-SAF-004 |
| SRS-ASM-006 | Missing critical data shall prevent an unconditional favourable result. | SYS-SAF-002 |
| SRS-ASM-007 | Identical inputs and rule configurations shall produce identical assessment results. | SYS-010 |
| SRS-ASM-008 | The software shall identify the assessment as meteorological guidance only. | SYS-015 |
| SRS-ASM-009 | The MVP shall indicate that airspace restrictions have not been verified. | SYS-015 |
| SRS-ASM-010 | Assessment rules and operating thresholds shall be documented and versioned. | SYS-010 |

### 3.7 Flight-window identification

| ID | Requirement | Parent |
|---|---|---|
| SRS-WIN-001 | The software shall evaluate available hourly forecast periods. | SYS-008 |
| SRS-WIN-002 | The software shall identify consecutive forecast periods with favourable meteorological assessments. | SYS-008 |
| SRS-WIN-003 | Identified windows shall include start time, end time and assessment status. | SYS-008 |
| SRS-WIN-004 | The software shall indicate when no favourable meteorological window is identified. | SYS-008 |
| SRS-WIN-005 | Periods containing insufficient critical data shall not be represented as favourable. | SYS-SAF-002 |
| SRS-WIN-006 | The software shall distinguish hourly forecast suitability from guaranteed continuous flight conditions. | SYS-SAF-006 |

### 3.8 User interface

| ID | Requirement | Parent |
|---|---|---|
| SRS-UI-001 | The software shall provide a responsive web interface. | SYS-011 |
| SRS-UI-002 | Essential weather information shall be accessible from the primary screen. | SYS-NF-007 |
| SRS-UI-003 | The interface shall use an aviation-inspired visual design. | SYS-NF-007 |
| SRS-UI-004 | Assessment states shall be distinguishable using text or symbols in addition to colour. | SYS-010 |
| SRS-UI-005 | The interface shall provide loading, error and unavailable-data states. | SYS-NF-002 |
| SRS-UI-006 | The user shall be able to navigate the forecast using touch and desktop input. | SYS-011 |
| SRS-UI-007 | The software shall not require application-specific account registration. | SYS-001 |

### 3.9 Preferences and data handling

| ID | Requirement | Parent |
|---|---|---|
| SRS-DAT-001 | External meteorological data shall be validated before assessment. | SYS-NF-002 |
| SRS-DAT-002 | The software shall preserve location, units, timestamps and data-source metadata. | SYS-013 |
| SRS-DAT-003 | The software shall identify outdated data using documented freshness rules. | SYS-SAF-003 |
| SRS-DAT-004 | External service failures shall produce understandable error messages. | SYS-NF-002 |
| SRS-DAT-005 | Previously retrieved data, if retained, shall be identified as historical or cached when current retrieval fails. | SYS-SAF-003 |
| SRS-DAT-006 | The software should retain the user's last selected location and drone profile. | SYS-016 |
| SRS-DAT-007 | The software should retain unit and display preferences. | SYS-016 |

## 4. Non-functional software requirements

| ID | Requirement | Parent |
|---|---|---|
| SRS-NF-001 | The software shall support private encrypted web access. | SYS-012 |
| SRS-NF-002 | The software shall support current target Android and desktop browsers. | SYS-011 |
| SRS-NF-003 | The software shall handle failed external requests without crashing. | SYS-NF-002 |
| SRS-NF-004 | Meteorological assessment logic shall be independently testable. | SYS-NF-005 |
| SRS-NF-005 | External data integrations shall be independently testable. | SYS-NF-006 |
| SRS-NF-006 | The software shall avoid unnecessary collection of personal information. | SYS-NF-004 |
| SRS-NF-007 | The software shall support incremental addition of future capabilities. | SYS-NF-005 |
| SRS-NF-008 | The software should present usable information within the agreed performance target. | SYS-NF-008 |
| SRS-NF-009 | The software shall support deployment on existing personal infrastructure. | SYS-NF-009 |
| SRS-NF-010 | Normal MVP operation shall not depend on mandatory paid software services. | SYS-014 |

## 5. Future software requirements

| ID | Capability | Parent |
|---|---|---|
| SRS-FUT-001 | Advanced multi-brand drone profiles. | SYS-101 |
| SRS-FUT-002 | Animated precipitation radar. | SYS-102 |
| SRS-FUT-003 | Weather model comparison. | SYS-103 |
| SRS-FUT-004 | Official airspace map and restriction processing. | SYS-104 |
| SRS-FUT-005 | Terrain and elevation visualisation. | SYS-105 |
| SRS-FUT-006 | Battery and return-flight estimation. | SYS-106 |
| SRS-FUT-007 | KP index and geomagnetic activity. | SYS-107 |
| SRS-FUT-008 | GNSS satellite prediction and sky plot. | SYS-108 |
| SRS-FUT-009 | Preflight checklist management. | SYS-109 |
| SRS-FUT-010 | Flight history management. | SYS-110 |
| SRS-FUT-011 | Photographic planning tools. | SYS-111 |
| SRS-FUT-012 | Public website deployment. | SYS-112 |
| SRS-FUT-013 | Flight record import. | SYS-113 |

Detailed software requirements for future modules shall be defined before their respective implementation phases.

## 6. Acceptance tests

| Test ID | Scenario | Expected result |
|---|---|---|
| AT-001 | Grant location permission. | Weather for the detected location is displayed. |
| AT-002 | Deny location permission. | Manual search remains available. |
| AT-003 | Search for another location. | Weather updates to the selected location. |
| AT-004 | Retrieve a complete forecast. | The next 72 hours are available for inspection. |
| AT-005 | Select a different forecast hour. | Relevant weather and wind values update. |
| AT-006 | Review altitude-specific wind. | Supported heights and associated values are displayed. |
| AT-007 | Provide an adverse wind condition. | Assessment identifies the relevant wind warning. |
| AT-008 | Provide precipitation exceeding profile limits. | Assessment identifies the adverse precipitation condition. |
| AT-009 | Remove critical meteorological data. | No unconditional favourable assessment is produced. |
| AT-010 | Simulate external service failure. | The application displays an error or clearly identified cached data. |
| AT-011 | Change drone profile limits. | Forecast assessments are recalculated. |
| AT-012 | Provide consecutive favourable forecast periods. | A corresponding meteorological window is identified. |
| AT-013 | Provide no favourable forecast periods. | No favourable window is reported. |
| AT-014 | Open on a supported Android device. | Essential functions remain usable. |
| AT-015 | Open on a supported desktop browser. | Essential functions remain usable. |
| AT-016 | Access remotely through the private network. | Application is available through encrypted access. |
| AT-017 | Review a favourable weather assessment. | The application states that legal airspace status is unverified. |
| AT-018 | Supply identical assessment inputs twice. | Identical assessment results are produced. |
| AT-019 | Supply an interpolated wind value. | The value is identified as estimated. |
| AT-020 | Review a forecast in another time zone. | Forecast times correspond to the selected location. |

## 7. Requirements traceability

All mandatory software requirements shall reference their parent system requirements.

All mandatory system requirements shall reference the corresponding user requirements or documented system constraints.

Before MVP release, mandatory software requirements shall be associated with verification tests and recorded test results.

## 8. Open decisions

- Supported weather variables and altitude levels.
- Weather and location data providers.
- Assessment thresholds and conservative operating margins.
- Data refresh and expiry intervals.
- Supported browser versions.
- Default drone profiles.
- Minimum favourable-window duration.
- Daylight filtering behaviour.
- Installable PWA requirements.
- Detailed performance targets.

## 9. Release criteria

The MVP shall be eligible for release when:

- Mandatory user, system and software requirements are implemented.
- Required acceptance tests pass.
- No unresolved critical safety or data-integrity defects remain.
- Private deployment is verified.
- Known limitations are documented.
- User acceptance is completed.

Future modules shall not block MVP release.

## 10. Approval

Status: Approved — v1.0, 2026-12-05, by Agus (product owner), recorded in `DECISIONS.md` DSF-DEC-001 D-001. Requirement text and IDs unchanged from v0.1; only §2a (priority convention) was added.

The approved SRS shall form the software requirements baseline for architecture planning, implementation and verification.