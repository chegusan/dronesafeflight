# FlightWeather — User Requirements Specification

| Document control | Details                            |
| ---------------- | ---------------------------------- |
| Document ID      | FW-URS-001                         |
| Version          | 1.0                                |
| Status           | Approved (2026-12-05)              |
| Project          | FlightWeather                      |
| Scope            | MVP and future product development |

## 1. Purpose

DroneSafeFlight shall provide drone pilots with an accessible, reliable and understandable tool for reviewing weather conditions and planning recreational drone flights.

The application shall consolidate relevant flight-planning information, reducing the need to consult multiple independent applications and websites.

## 2. Intended users

The initial product is intended for personal recreational drone use.

The long-term product shall support multiple drone manufacturers, models and pilot preferences, with the possibility of future public availability.

## 3. User objectives

The user should be able to:

- Open the application and quickly understand current weather conditions.
- Review weather forecasts for the next 72 hours.
- Obtain forecasts for their current location or another selected location.
- Understand wind conditions at different flight altitudes.
- Identify potentially favourable meteorological flight windows.
- Understand the reasons behind weather-related warnings.
- Access the application from a mobile device or desktop computer.

## 4. MVP user requirements

| ID     | User requirement                                                                                   | Priority |
| ------ | -------------------------------------------------------------------------------------------------- | -------- |
| UR-001 | The user shall be able to access the application without creating an application-specific account. | MUST     |
| UR-002 | The user shall be able to obtain weather information for their current location.                   | MUST     |
| UR-003 | The user shall be able to search for and select another geographical location.                     | MUST     |
| UR-004 | The user shall be able to review current weather conditions.                                       | MUST     |
| UR-005 | The user shall be able to review hourly forecasts covering the next 72 hours.                      | MUST     |
| UR-006 | The user shall be able to review wind speed, direction and available gust information.             | MUST     |
| UR-007 | The user shall be able to review wind conditions at different altitudes.                           | MUST     |
| UR-008 | The user shall be able to identify potentially favourable weather windows for drone flights.       | MUST     |
| UR-009 | The user shall be able to select or configure a basic drone profile.                               | MUST     |
| UR-010 | The user shall be able to understand the reasons behind unfavourable weather assessments.          | MUST     |
| UR-011 | The user shall be able to access the application from mobile and desktop devices.                  | MUST     |
| UR-012 | The user shall be able to access the application remotely through a private connection.            | MUST     |
| UR-013 | The user shall be able to identify outdated, unavailable or estimated information.                 | MUST     |
| UR-014 | The user shall not require additional paid subscriptions for normal MVP operation.                 | MUST     |
| UR-015 | The user shall be able to distinguish meteorological suitability from legal flight authorisation.  | MUST     |
| UR-016 | The user should be able to retain location, drone and display preferences between sessions.        | SHOULD   |

## 5. Future user requirements

| ID     | User requirement                                                                  | Priority |
| ------ | --------------------------------------------------------------------------------- | -------- |
| UR-101 | Access advanced multi-brand drone profiles.                                       | FUTURE   |
| UR-102 | Review animated precipitation radar.                                              | FUTURE   |
| UR-103 | Compare available weather models and forecast uncertainty.                        | FUTURE   |
| UR-104 | Review official Irish airspace restrictions and available temporary restrictions. | FUTURE   |
| UR-105 | Review terrain and elevation information.                                         | FUTURE   |
| UR-106 | Estimate battery consumption and return-flight requirements.                      | FUTURE   |
| UR-107 | Review geomagnetic activity and KP forecasts.                                     | FUTURE   |
| UR-108 | Review predicted GNSS satellite availability and geometry.                        | FUTURE   |
| UR-109 | Complete preflight checklists.                                                    | FUTURE   |
| UR-110 | Maintain flight records and history.                                              | FUTURE   |
| UR-111 | Review photographic planning information, including golden hour.                  | FUTURE   |
| UR-112 | Access the application through a public website if public deployment is approved. | FUTURE   |
| UR-113 | Import compatible drone flight records.                                           | FUTURE   |

## 6. User experience requirements

The application shall prioritise:

- Rapid access to essential information.
- A clean aviation-inspired visual design.
- Clear and consistent weather warnings.
- Minimal navigation.
- Readability on mobile devices.
- Transparent presentation of data limitations.

The proposed usability target is for the user to understand the main meteorological conditions within 30 seconds of opening the application under normal operating conditions.

## 7. Scope exclusions

The MVP shall not require:

- Drone hardware integration.
- Real-time drone telemetry.
- Autonomous flight control.
- Public hosting or a public domain.
- Payment processing.
- Application-specific user accounts.
- Artificial intelligence services.
- Advanced battery or GNSS calculations.
- Automated airspace verification.

## 8. User acceptance criteria

The MVP shall be considered acceptable when the user can:

1. Open the application from a supported mobile or desktop browser.
2. Select their current location or another location.
3. Review current weather conditions and a 72-hour forecast.
4. Review available wind information at multiple altitudes.
5. Identify potentially favourable meteorological flight windows.
6. Understand the reasons behind weather warnings.
7. Identify unavailable or outdated data.
8. Access the application privately from outside the home network.
9. Complete the above activities without additional paid subscriptions.

## 9. Approval

Status: Approved — v1.0, 2026-12-05, by Agus (product owner), recorded in `DECISIONS.md` DSF-DEC-001 D-001.

Revision note: v0.1 header said Draft while §9 said Approved; v1.0 resolves this. Requirement text and IDs unchanged.

Approval shall establish the initial user requirements baseline. Future functionality shall be implemented incrementally following separate review and approval.
