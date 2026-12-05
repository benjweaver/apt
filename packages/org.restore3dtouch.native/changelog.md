## 0.1.4 - 2026-12-05

Version 0.1.3 was never released; its changes ship here.

### Added

- Turn the pressure test into a Test 3D Touch page modeled on iOS 12's 3D Touch
  settings: a Light, Medium, and Firm control that applies at once, and an
  original landscape image to Peek with a light press and Pop with a harder
  one, alongside the live pressure meter. Pop shows the full image as an
  overlay on the page rather than presenting a new screen.

### Changed

- Use AltList's app picker for Excluded Apps instead of a custom list, and
  depend on `com.opa334.altlist`. Existing exclusions carry over because AltList
  stores the same list of bundle identifiers under the same key.
- Redraw the Settings icon in the style of iOS 18's dark icons: blue "3D" on a
  near-black tile. `Artwork/make-icon.swift` generates every size.

## 0.1.2 - 2026-12-05

### Fixed

- Apply settings through one refresh path, whether Settings posts its change
  notification or an app returns to the foreground. Rebuild context-menu drivers
  only when a setting that selects them changes, and keep an in-progress touch's
  Pop state instead of resetting it.
- Use one rule for where the chosen sensitivity applies, so the force-click
  driver, native classifiers, and preview recognizer always agree.
- Stop promoting the replaced build to last-known-good on every deployment. Only
  a package named by `ROLLBACK_PACKAGE`, or the installed build after the new
  `mark-known-good.sh`, becomes the rollback target.
- Show the pressure test as a plain Settings page that scrolls at large text
  sizes without taking touches from the pressure pad.
- Link the Settings bundle against the repository's stubs even when Theos is
  installed outside the repository.
- Fail core tests on compile errors in sanitized builds instead of reporting the
  sanitizers as unavailable.
- Run the Pressure Diagnostic's launch keyboard probe once, hide its status bar,
  and label the driver force it logs.

### Changed

- Run the deployment, rollback, and verification scripts end to end against a
  stand-in device in tests, instead of searching their source text.
- Use `grep` instead of ripgrep in package validation, and accept any supported
  control archive compression.
- Share preference keys between the tweak and Settings through
  `Core/Preferences.h`, and factor duplicated driver, recognizer, and system
  activation code in the tweak.
- Skip building keyboard trace messages when debug logging is off.
- Remove the unused `PressureRecognizer` state machine and its tests.

## 0.1.1 - 2026-12-04

### Added

- Add Light, Medium, and Firm sensitivity using Apple’s original 0.8, 1.0,
  and 1.2 sensitivity positions.
- Add a native Settings pressure-test area driven by live `UITouch.force`.
- Test the production interaction policy for sensitivity, normalized Pop, and
  version-gated system activation styles.

### Changed

- Route Light, Medium, and Firm through UIKit's retained native force classifier
  and preview-recognizer sensitivity paths. Keep compatibility scaling only for
  the modern force-click driver, which bypasses Apple's sensitivity multiplier;
  verify all three presets on the iPhone XS Max.
- Replace the development-oriented top-level settings with a smaller main page
  and separate Features and Advanced pages.
- Combine context-menu activation and Peek and Pop under “Menus and Previews,”
  rename Haptic Touch fallback to “Allow Touch and Hold,” and remove the
  Safari-only and uninstalled diagnostic-app controls.
- Filter hidden, prohibited, placeholder, removed, and web applications from
  exclusions without adding an AppList dependency.
- Normalize the emergency Pop fallback against `maximumPossibleForce` and route
  system driver styles through the OS compatibility policy.

### Fixed

- Keep diagnostic staging and the single rollback copy outside
  `/var/jb/Applications`, remove leftovers from older deployments, and document
  that the rootless diagnostic must not coexist with an Xcode-installed copy, so
  Dopamine does not reject duplicate diagnostic bundle IDs.
- Serialize and cap diagnostic log files to prevent concurrent append races and
  unbounded growth.
- Notify injected processes immediately after an application exclusion changes.
- Make the custom pressure-test page participate in PreferenceLoader’s controller
  hierarchy instead of crashing when Settings assigns its root controller.

## 0.1.0 - 2026-12-03

- Replace the single iPhone XS Max/iOS 18.7 build guard with an explicit genuine
  3D Touch device and OS matrix, UIKit force-capability checks, and independent
  class and selector gates for each feature so unavailable paths retain stock
  behavior.
- Add rootless iOS 15–18 and rootful iOS 13–18 package workflows, including
  package-layout, architecture, deployment-target, and binary-slice validation.
  The rootless package is the release artifact; the rootful legacy-arm64e path is
  retained for contributors and has not been built or physically tested.
- Add automated eligibility coverage for every supported product identifier,
  each device family’s OS ceiling, excluded devices, and unsupported releases.
- Describe the iPhone XS Max on iOS 18.7 as the only tested environment and mark
  all other device and OS combinations experimental until physical evidence is
  recorded.
- Keep UIKit trait lookup out of process initializers and evaluate force capability
  from live interaction views, preventing an early SpringBoard launch assertion.
- Make an explicitly supplied rollback package take precedence over the currently
  installed archive during same-version development replacements.

