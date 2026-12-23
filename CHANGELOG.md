# Unreleased

- Preserve explicitly typed binary documents as `ArrayBuffer` when reading State, Activity Profile, and Agent Profile resources with the built-in adapters ([#463](https://github.com/xapijs/xapi/pull/463)). JSON and textual formats, including XML and SVG, keep their existing decoding. Responses without a `Content-Type` keep the legacy text/JSON decoding.

# 3.0.4 (13 Dec 2026)

- Bumped `axios` from 1.15.2 to 1.22.0 to resolve security vulnerabilities in the bundled copy ([#432](https://github.com/xapijs/xapi/pull/432)). This increases the browser bundle size by around 21 KB, from axios itself.
- Bumped development dependencies, including Jest 30, TypeScript 6, Rollup plugins, Babel, ESLint and Prettier ([#430](https://github.com/xapijs/xapi/pull/430), [#432](https://github.com/xapijs/xapi/pull/432))
- Added a release workflow that stages npm releases for 2FA approval and creates the GitHub release ([#434](https://github.com/xapijs/xapi/pull/434))

# 3.0.3 (27 Apr 2026)

- Bumped `axios` to resolve critical security vulnerability ([#424](https://github.com/xapijs/xapi/pull/424))
- Bumped `@rollup/plugin-terser` to resolve security vulnerability ([#427](https://github.com/xapijs/xapi/pull/427))
- Bumped `js-yaml` to resolve security vulnerability ([#428](https://github.com/xapijs/xapi/pull/428))
- Bumped `rimraf` to resolve security vulnerability ([#429](https://github.com/xapijs/xapi/pull/429))

# 3.0.2 (19 Sep 2025)

- Added CLRF support to prettier ([#410](https://github.com/xapijs/xapi/pull/410))
- Replaced YML CodeQL with GitHub built-in CodeQL ([#415](https://github.com/xapijs/xapi/pull/415))
- Replaced `ContextActivity` with `Activity` ([#414](https://github.com/xapijs/xapi/issues/414), [#416](https://github.com/xapijs/xapi/pull/416))
- Removed unused `babel-jest` dev dependency ([#409](https://github.com/xapijs/xapi/pull/409))
- Removed CodeClimate ([#417](https://github.com/xapijs/xapi/pull/417))

# 3.0.1 (21 Nov 2024)

- Bumped development dependencies
- Migrated to eslint 9.x
- Fixed security vulnerabilities (CVE-2024-4067, CVE-2024-47068, CVE-2024-21538)
- Various fixes and improvements for type safety
- Added VSCode extension recommendations for development
- Improved unit test code coverage

# 3.0.0 (10 Sep 2024)

- Added `adapter` property to `XAPI` constructor params, allowing a choice between `axios` (Default), `fetch` or a custom adapter function
- Adds support for edge environments through the `fetch` adapter
- Updated `axios` to patch security vulnerability ([CVE-2024-39338](https://github.com/advisories/GHSA-8hc4-vh64-cxmj))

# 2.2.8 (31 Jul 2024)

- Updated `braces` to patch security vulnerability
- Updated `ws` to patch security vulnerability

# 2.2.7 (16 Apr 2024)

- Removed `babel-plugin-transform-class-properties` to patch security vulnerability ([#17](https://github.com/xapijs/xapi/security/dependabot/17))

# 2.2.6 (16 Apr 2024)

- Updated dependencies
- Updated `follow-redirects` to patch security vulnerability

# 2.2.5 (13 Jan 2024)

- Updated dependencies
- Updated `follow-redirects` to patch security vulnerability

# 2.2.4 (4 Nov 2023)

- Updated dependencies

# 2.2.3 (24 Sep 2023)

- Fixed `getSearchQueryParamsAsObject` helper returning incorrect value when no query params present
- Updated dependencies

# 2.2.2 (06 Aug 2023)

- Added `moreInfo` property to `ActivityDefinition` interface
- Changed `display` property on `Verb` interface to be optional
- Changed `homePage` and `name` properties on `Account` Interface to be required
- Changed incorrect property `members` to `member` on `Group`
- Divided `Group` Interface into `AnonymousGroup` and `IdentifiedGroup`
- Added `InverseFunctionalIdentifier` interface
- Changed `objectType` property on `Activity` interface to be optional
- Changed `objectType` property on `Agent` interface to be required when used as `Statement` `object`

# 2.2.1 (02 Aug 2023)

- Added missing `version` property to `Statement`
- Corrected to `Timestamp` type for `stored` and `timestamp` properties on `Statement`
- Added missing `SubStatement` interface (See https://github.com/adlnet/xAPI-Spec/blob/master/xAPI-Data.md#substatements)
- Corrected `StatementObject` union type to use `SubStatement` instead of `Statement`
- Updated dependencies
- Updated CI to test against node v16.x

# 2.2.0 (01 Feb 2023)

- Improved `calculateISO8601Duration` to return durations including milliseconds
- Fixed `calculateISO8601Duration` incorrectly returning `PT` when the duration was 0 seconds (It now returns `PT0S`)
- Fixed `calculateISO8601Duration` incorrectly handling negative durations (It now returns `PT0S`)

# 2.1.2 (29 Dec 2022)

- Moved `XAPI` subclass methods to prototype to improve external testability

# 2.1.1 (29 Dec 2022)

- Updated dependencies
- Improved handling of query parameters for `getSearchQueryParamsAsObject` helper

# 2.1.0 (16 Nov 2022)

- Added new `getAxios()` helper method ([#289](https://github.com/xapijs/xapi/pull/289))

# 2.0.2 (13 Sep 2022)

- Fixed security vulnerabilities in dependencies

# 2.0.1 (1 Nov 2021)

- Fixed issue with incorrect Document return type on getState
- Bumped dependencies

# 2.0.0 (27 Oct 2021)

- Changed public API to use single object parameter
- Added full unit test coverage for node/dom environments
- Added new `useCacheBuster` feature for GET methods (Thanks [@wuzzo-mike](https://github.com/wuzzo-mike)!)
- Refactored entire library structure
- Bumped dependencies

# 1.2.3 (6 Oct 2021)

- Bumped dependencies
- Improved node testing

# 1.2.2 (7 Sep 2021)

- Bumped `axios` to solve security vulnerability
- Bumped dependencies

# 1.2.1 (3 Jul 2021)

- Document resources can now accept any content type ([#167](https://github.com/xapijs/xapi/issues/167))
- Query parameter decoding now correctly handling plus signs ([#175](https://github.com/xapijs/xapi/issues/175))
- Bumped dependencies

# 1.2.0 (23 Mar 2021)

- Added `toBasicAuth()` helper method ([#145](https://github.com/xapijs/xapi/pull/145))
- Updated e2e GitHub Actions workflow to run simultaneously ([#155](https://github.com/xapijs/xapi/pull/155))

# 1.1.0 (16 Mar 2021)

- Added `sendStatements()` method
- Added `voidStatements()` method
- Fixed return types for `getStatement()`, `getStatements()` and `getMoreStatements()` when requesting attachments
- Bumped dependencies

# 1.0.1 (12 Mar 2021)

- Fixed optional chaining not being transpiled with Babel on arm-64 devices ([#146](https://github.com/xapijs/xapi/issues/146))

# 1.0.0 (7 Mar 2021)

- The officially stable launch of xAPI.js v1.0.0! 🎉
- Added additional getting started examples
- Improved readme

# 0.6.10 (12 Jan 2021)

- Bumped `axios` to solve security vulnerability
- Bumped `node-notifier` to solve security vulnerability

# 0.6.9 (18 Oct 2020)

- Bundle external, non built-in dependencies for axios

# 0.6.8 (18 Oct 2020)

- Fixed typo in TinCanLaunchData
- Bumped dependencies

# 0.6.7 (14 Oct 2020)

- Added exports for helper interfaces

# 0.6.6 (14 Oct 2020)

- Fixed hash data returning in launch param helpers
- Improved multipart/mixed detection
- Added Prettier
- Bumped dependencies

# 0.6.5 (4 Oct 2020)

- Added missing parameter `since` when retrieving multiple Documents

# 0.6.4 (27 Sep 2020)

- Fixed Statement query interfaces for `format` parameter

# 0.6.3 (27 Sep 2020)

- Fixed xAPI Launch not returning error in Promise
- Added coercion for `actor.account`

# 0.6.2 (22 Sep 2020)

- Added additional constructor parameter to set XAPI version header

# 0.6.1 (21 Sep 2020)

- Coerce `actor` string arrays to strings if found in query string

# 0.6.0 (15 Sep 2020)

- Added `getXAPILaunchData()` method
- Added `getTinCanLaunchData()` method
- Added Terser to produce minified bundles

# 0.5.0 (12 Sep 2020)

- Fixed `getMoreStatements()` to use correct URL
- Fixed error if no `Content-Type` header is returned from LRS
- Changes responses to return entire `AxiosResponse` instead of `data` property (For ETag support)
- Added support for sending ETags with requests where required/optional

# 0.4.0 (8 Sep 2020)

- Added Activities Resource

# 0.3.0 (26 Aug 2020)

- Fixed Rollup configuration to export for UMD (Browser), CJS (Node) and ESM (Browser)

# 0.2.1 (5 Aug 2020)

- Fixed issue when using `getStatements()` and querying with `actor` parameter (https://github.com/xapijs/xapi/issues/34)

# 0.2.0 (28 May 2020)

- Split out SCORM profile, cmi5 profile, cmi5 demo into separate repos
- Module now exports as a single class
- Added State Resource documentation
- Added Activity Profile Resource documentation
- Added Agent Profile Resource documentation
- Modified authentication handling as per spec
- Added About Resource and documentation
- Added documentation for attachments
- Added support for deletion of multiple State documents
- Added Agents Resource and documentation
- Moved documentation to GitBook
- Scoped packages to `@xapi` namespace

# 0.1.0 (11 May 2020)

- cmi5 profile: Implemented profile for cmi5 defined statements
- cmi5 profile: Added additional helpers for cmi5 allowed statements
- cmi5 profile: Added demo
- SCORM profile: Added additional methods (WIP)
- SCORM profile: Added Jest tests
- xAPI: Renamed `LRSConnection` to `XAPI`
- xAPI: Added Activity Profile API
- xAPI: Added Agent Profile API
- xAPI: Added Activity State API
- xAPI: Added Jest tests for new APIs
- Global: Added eslint
- Global: Added Rollup bundling for umd/esm export

# 0.0.3 (21 Apr 2020)

- Extended documentation for xAPI Wrapper
- Added `getMoreStatements()` method

# 0.0.2 (14 Apr 2020)

- Added Jest unit tests for LRSConnection
- Added `voidStatement()` and `getVoidedStatement()` methods
- Updated `getStatements()` to support queries

# 0.0.1 (10 Feb 2020)

- Added xAPI LRS connection and statement getting/sending (WIP)
- Added SCORM Profile for performing SCORM style xAPI communications (WIP)
